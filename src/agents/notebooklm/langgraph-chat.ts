import { StateGraph, END, START } from '@langchain/langgraph';
import { BaseMessage, HumanMessage, AIMessage } from '@langchain/core/messages';
import { NotebookLMTool } from './notebooklmAgent';
import * as readline from 'readline';

/**
 * State interface for the chat graph
 */
interface ChatState {
  messages: BaseMessage[];
  notebookContext?: string;
  lastNotebookId?: string;
}

/**
 * NotebookLM LangGraph Chat Agent
 * Uses Gemini CLI for natural language understanding
 * and NotebookLM CLI for operations
 */
export class NotebookLMChatAgent {
  private tool: NotebookLMTool;
  private graph: any;

  constructor() {
    this.tool = new NotebookLMTool();
    this.graph = this.buildGraph();
  }

  /**
   * Build the LangGraph workflow
   */
  private buildGraph() {
    const workflow = new StateGraph<ChatState>({
      channels: {
        messages: {
          value: (left: BaseMessage[], right: BaseMessage[]) => left.concat(right),
          default: () => [],
        },
        notebookContext: {
          value: (left?: string, right?: string) => right || left,
          default: () => undefined,
        },
        lastNotebookId: {
          value: (left?: string, right?: string) => right || left,
          default: () => undefined,
        },
      },
    });

    // Add nodes
    workflow.addNode('understand', this.understandIntent.bind(this));
    workflow.addNode('execute', this.executeCommand.bind(this));
    workflow.addNode('respond', this.generateResponse.bind(this));

    // Add edges
    workflow.addEdge(START as any, 'understand');
    workflow.addEdge('understand' as any, 'execute');
    workflow.addEdge('execute' as any, 'respond');
    workflow.addEdge('respond' as any, END);

    return workflow.compile();
  }

  /**
   * Understand user intent using pattern matching
   * (In production, this would use Gemini CLI)
   */
  private async understandIntent(state: ChatState): Promise<Partial<ChatState>> {
    const lastMessage = state.messages[state.messages.length - 1];
    const userInput = lastMessage.content.toString().toLowerCase();

    // Extract intent and parameters
    let intent = 'unknown';
    let params: any = {};

    if (userInput.includes('list') && userInput.includes('notebook')) {
      intent = 'list_notebooks';
    } else if (userInput.includes('create') && userInput.includes('notebook')) {
      intent = 'create_notebook';
      const titleMatch = lastMessage.content.toString().match(/["']([^"']+)["']|create notebook (.+)/i);
      params.title = titleMatch ? (titleMatch[1] || titleMatch[2]).trim() : 'New Notebook';
    } else if (userInput.includes('research') || userInput.includes('search')) {
      intent = 'start_research';
      const queryMatch = lastMessage.content.toString().match(/["']([^"']+)["']|research (.+)|search (.+)/i);
      params.query = queryMatch ? (queryMatch[1] || queryMatch[2] || queryMatch[3]).trim() : '';
    } else if (userInput.includes('podcast') || userInput.includes('audio')) {
      intent = 'create_audio';
      const idMatch = lastMessage.content.toString().match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : state.lastNotebookId;
    } else if (userInput.includes('video')) {
      intent = 'create_video';
      const idMatch = lastMessage.content.toString().match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : state.lastNotebookId;
    } else if (userInput.includes('report')) {
      intent = 'create_report';
      const idMatch = lastMessage.content.toString().match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : state.lastNotebookId;
    } else if (userInput.includes('status')) {
      intent = 'check_status';
      const idMatch = lastMessage.content.toString().match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : state.lastNotebookId;
    } else if (userInput.includes('query') || userInput.includes('ask')) {
      intent = 'query_notebook';
      const idMatch = lastMessage.content.toString().match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : state.lastNotebookId;
      const queryMatch = lastMessage.content.toString().match(/["']([^"']+)["']/);
      params.query = queryMatch ? queryMatch[1] : '';
    } else if (userInput.includes('help')) {
      intent = 'help';
    }

    return {
      notebookContext: JSON.stringify({ intent, params }),
    };
  }

  /**
   * Execute NotebookLM command based on intent
   */
  private async executeCommand(state: ChatState): Promise<Partial<ChatState>> {
    const context = JSON.parse(state.notebookContext || '{}');
    const { intent, params } = context;

    let result = '';
    let newNotebookId = state.lastNotebookId;

    try {
      switch (intent) {
        case 'list_notebooks':
          result = await this.tool.listNotebooks();
          break;

        case 'create_notebook':
          result = await this.tool.createNotebook(params.title);
          // Extract notebook ID
          const idMatch = result.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
          if (idMatch) {
            newNotebookId = idMatch[0];
          }
          break;

        case 'start_research':
          if (!params.query) {
            result = 'Please specify what you want to research.';
          } else {
            // Create notebook for research
            const nbResult = await this.tool.createNotebook(`Research: ${params.query}`);
            const nbId = nbResult.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
            if (nbId) {
              newNotebookId = nbId[0];
              result = await this.tool.startResearch(params.query, nbId[0], 'fast');
            } else {
              result = 'Failed to create notebook for research.';
            }
          }
          break;

        case 'create_audio':
          if (!params.notebookId) {
            result = 'Please provide a notebook ID or create a notebook first.';
          } else {
            result = await this.tool.createAudio(params.notebookId);
          }
          break;

        case 'create_video':
          if (!params.notebookId) {
            result = 'Please provide a notebook ID or create a notebook first.';
          } else {
            result = await this.tool.createVideo(params.notebookId);
          }
          break;

        case 'create_report':
          if (!params.notebookId) {
            result = 'Please provide a notebook ID or create a notebook first.';
          } else {
            result = await this.tool.createReport(params.notebookId);
          }
          break;

        case 'check_status':
          if (!params.notebookId) {
            result = 'Please provide a notebook ID or create a notebook first.';
          } else {
            result = await this.tool.checkStudioStatus(params.notebookId);
          }
          break;

        case 'query_notebook':
          if (!params.notebookId) {
            result = 'Please provide a notebook ID.';
          } else if (!params.query) {
            result = 'Please provide a question.';
          } else {
            result = await this.tool.queryNotebook(params.notebookId, params.query);
          }
          break;

        case 'help':
          result = this.getHelpMessage();
          break;

        default:
          result = 'I didn\'t understand that. Type "help" for available commands.';
      }
    } catch (error: any) {
      result = `Error: ${error.message}`;
    }

    return {
      notebookContext: JSON.stringify({ ...context, result }),
      lastNotebookId: newNotebookId,
    };
  }

  /**
   * Generate response message
   */
  private async generateResponse(state: ChatState): Promise<Partial<ChatState>> {
    const context = JSON.parse(state.notebookContext || '{}');
    const { result } = context;

    const aiMessage = new AIMessage(result || 'No result available.');

    return {
      messages: [aiMessage],
    };
  }

  /**
   * Get help message
   */
  private getHelpMessage(): string {
    return `
🤖 NotebookLM Chat Agent - Available Commands:

📚 Notebooks:
  • "list my notebooks" - Show all notebooks
  • "create notebook 'Title'" - Create a new notebook

🔍 Research:
  • "research 'AI trends 2026'" - Start research
  • "search for 'quantum computing'" - Same as research

🎙️ Content Generation:
  • "generate podcast" - Create audio (uses last notebook)
  • "create video" - Create video (uses last notebook)
  • "generate report" - Create report (uses last notebook)

📊 Status & Queries:
  • "check status" - Check generation status (uses last notebook)
  • "query 'What are the findings?'" - Ask questions (uses last notebook)

💡 Tips:
  • After creating/researching, you can use "generate podcast" without specifying ID
  • Notebook IDs are remembered during the session
  • Type "exit" or "quit" to end the chat

Examples:
  > create notebook 'AI Research 2026'
  > research 'artificial intelligence trends'
  > generate podcast
  > check status
`;
  }

  /**
   * Process a user message
   */
  async chat(userMessage: string): Promise<string> {
    const initialState: ChatState = {
      messages: [new HumanMessage(userMessage)],
      lastNotebookId: undefined,
    };

    const result = await this.graph.invoke(initialState);
    const lastMessage = result.messages[result.messages.length - 1];
    
    return lastMessage.content.toString();
  }

  /**
   * Start interactive chat session
   */
  async startInteractiveChat() {
    console.log('🚀 NotebookLM LangGraph Chat Agent');
    console.log('=' .repeat(60));
    console.log('Type "help" for available commands, "exit" to quit\n');

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const askQuestion = () => {
      rl.question('You: ', async (input) => {
        const userInput = input.trim();

        if (!userInput) {
          askQuestion();
          return;
        }

        if (userInput.toLowerCase() === 'exit' || userInput.toLowerCase() === 'quit') {
          console.log('\n👋 Goodbye!');
          rl.close();
          return;
        }

        try {
          const response = await this.chat(userInput);
          console.log(`\nAgent: ${response}\n`);
        } catch (error: any) {
          console.error(`\n❌ Error: ${error.message}\n`);
        }

        askQuestion();
      });
    };

    askQuestion();
  }
}

// Run interactive chat if executed directly
if (require.main === module) {
  const agent = new NotebookLMChatAgent();
  agent.startInteractiveChat();
}

export default NotebookLMChatAgent;
