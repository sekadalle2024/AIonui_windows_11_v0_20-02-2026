import { StateGraph, END, START } from '@langchain/langgraph';
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages';
import { NotebookLMTool } from './notebooklmAgent';
import { NotebookLMJsonValidator, NotebookLMResponse } from './json-validator';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as readline from 'readline';

const execAsync = promisify(exec);

/**
 * State interface for the chat graph
 */
interface ChatState {
  messages: BaseMessage[];
  intent?: string;
  params?: any;
  result?: string;
  structuredResponse?: NotebookLMResponse;
  lastNotebookId?: string;
  returnStructured?: boolean;
}

/**
 * NotebookLM LangGraph Chat Agent with Gemini CLI
 * Uses Gemini CLI for natural language understanding
 * and NotebookLM CLI for operations
 */
export class NotebookLMGeminiChatAgent {
  private tool: NotebookLMTool;
  private graph: any;
  private conversationHistory: BaseMessage[] = [];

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
          default: (): BaseMessage[] => [],
        },
        intent: {
          value: (left?: string, right?: string) => right || left,
          default: (): string | undefined => undefined,
        },
        params: {
          value: (left?: any, right?: any) => right || left,
          default: (): any => ({}),
        },
        result: {
          value: (left?: string, right?: string) => right || left,
          default: (): string | undefined => undefined,
        },
        lastNotebookId: {
          value: (left?: string, right?: string) => right || left,
          default: (): string | undefined => undefined,
        },
      },
    });

    // Add nodes
    workflow.addNode('understand', this.understandWithGemini.bind(this));
    workflow.addNode('execute', this.executeCommand.bind(this));
    workflow.addNode('respond', this.generateResponse.bind(this));

    // Add edges
    workflow.addEdge(START as any, 'understand' as any);
    workflow.addEdge('understand' as any, 'execute' as any);
    workflow.addEdge('execute' as any, 'respond' as any);
    workflow.addEdge('respond' as any, END as any);

    return workflow.compile();
  }

  /**
   * Use Gemini CLI to understand user intent
   */
  private async understandWithGemini(state: ChatState): Promise<Partial<ChatState>> {
    const lastMessage = state.messages[state.messages.length - 1];
    const userInput = lastMessage.content.toString();

    const systemPrompt = `You are an intent classifier for a NotebookLM assistant. 
Analyze the user's message and extract:
1. intent: one of [list_notebooks, create_notebook, start_research, create_audio, create_video, create_report, check_status, query_notebook, help, unknown]
2. params: relevant parameters (title, query, notebookId, etc.)

Respond ONLY with valid JSON in this format:
{"intent": "intent_name", "params": {"key": "value"}}

Available intents:
- list_notebooks: List all notebooks
- create_notebook: Create a new notebook (params: title)
- start_research: Start research (params: query)
- create_audio: Generate podcast (params: notebookId optional)
- create_video: Generate video (params: notebookId optional)
- create_report: Generate report (params: notebookId optional)
- check_status: Check generation status (params: notebookId optional)
- query_notebook: Ask questions (params: notebookId, query)
- help: Show help message

User message: "${userInput}"`;

    try {
      // Call Gemini CLI
      const { stdout } = await execAsync(`gemini-cli "${systemPrompt}"`, {
        timeout: 30000,
        maxBuffer: 1024 * 1024,
      });

      // Parse Gemini response
      const jsonMatch = stdout.match(/\{[^}]+\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          intent: parsed.intent,
          params: parsed.params || {},
        };
      }
    } catch (error: any) {
      console.warn('Gemini CLI failed, using fallback pattern matching:', error.message);
    }

    // Fallback to pattern matching if Gemini fails
    return this.fallbackIntentDetection(userInput, state.lastNotebookId);
  }

  /**
   * Fallback intent detection using pattern matching
   */
  private fallbackIntentDetection(userInput: string, lastNotebookId?: string): Partial<ChatState> {
    const lowerInput = userInput.toLowerCase();
    let intent = 'unknown';
    let params: any = {};

    // Detect query to specific notebook (French: "envoie la requete", "requête")
    if ((lowerInput.includes('requete') || lowerInput.includes('requête') || lowerInput.includes('envoie')) && 
        (lowerInput.includes('notebook') || lowerInput.includes('au notebook'))) {
      intent = 'query_notebook';
      
      // Extract notebook title
      const notebookMatch = userInput.match(/notebook\s*["']([^"']+)["']/i) || 
                           userInput.match(/au notebook\s*["']([^"']+)["']/i);
      
      if (notebookMatch) {
        params.notebookTitle = notebookMatch[1];
      }
      
      // Extract query content (everything in quotes after the notebook title)
      const queryMatches = userInput.match(/["']([^"']+)["']/g);
      if (queryMatches && queryMatches.length > 1) {
        // Take the last quoted text as the query
        params.query = queryMatches[queryMatches.length - 1].replace(/["']/g, '');
      } else if (queryMatches && queryMatches.length === 1 && !notebookMatch) {
        // If only one quote and no notebook match, it's the query
        params.query = queryMatches[0].replace(/["']/g, '');
      }
      
      return { intent, params };
    }

    if (lowerInput.includes('list') && lowerInput.includes('notebook')) {
      intent = 'list_notebooks';
    } else if (lowerInput.includes('create') && lowerInput.includes('notebook')) {
      intent = 'create_notebook';
      const titleMatch = userInput.match(/["']([^"']+)["']|create notebook (.+)/i);
      params.title = titleMatch ? (titleMatch[1] || titleMatch[2]).trim() : 'New Notebook';
    } else if (lowerInput.includes('research') || lowerInput.includes('search')) {
      intent = 'start_research';
      const queryMatch = userInput.match(/["']([^"']+)["']|research (.+)|search (.+)/i);
      params.query = queryMatch ? (queryMatch[1] || queryMatch[2] || queryMatch[3]).trim() : '';
    } else if (lowerInput.includes('podcast') || lowerInput.includes('audio')) {
      intent = 'create_audio';
      const idMatch = userInput.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : lastNotebookId;
    } else if (lowerInput.includes('video')) {
      intent = 'create_video';
      const idMatch = userInput.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : lastNotebookId;
    } else if (lowerInput.includes('report')) {
      intent = 'create_report';
      const idMatch = userInput.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : lastNotebookId;
    } else if (lowerInput.includes('status')) {
      intent = 'check_status';
      const idMatch = userInput.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : lastNotebookId;
    } else if (lowerInput.includes('query') || lowerInput.includes('ask')) {
      intent = 'query_notebook';
      const idMatch = userInput.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : lastNotebookId;
      const queryMatch = userInput.match(/["']([^"']+)["']/);
      params.query = queryMatch ? queryMatch[1] : '';
    } else if (lowerInput.includes('help')) {
      intent = 'help';
    }

    return { intent, params };
  }

  /**
   * Execute NotebookLM command based on intent
   */
  private async executeCommand(state: ChatState): Promise<Partial<ChatState>> {
    const { intent, params } = state;
    let result = '';
    let newNotebookId = state.lastNotebookId;

    try {
      switch (intent) {
        case 'list_notebooks':
          result = await this.tool.listNotebooks();
          result = `📚 Your notebooks:\n${result}`;
          break;

        case 'create_notebook':
          result = await this.tool.createNotebook(params.title);
          const idMatch = result.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
          if (idMatch) {
            newNotebookId = idMatch[0];
            result = `✅ Notebook created!\n${result}\n\n💡 You can now use "generate podcast" or "create video" without specifying the ID.`;
          }
          break;

        case 'start_research':
          if (!params.query) {
            result = '❌ Please specify what you want to research.\nExample: "research \'AI trends 2026\'"';
          } else {
            const nbResult = await this.tool.createNotebook(`Research: ${params.query}`);
            const nbId = nbResult.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
            if (nbId) {
              newNotebookId = nbId[0];
              const researchResult = await this.tool.startResearch(params.query, nbId[0], 'fast');
              result = `🔍 Research started!\n${researchResult}\n\n💡 Notebook ID: ${nbId[0]}\nYou can now check status or generate content.`;
            } else {
              result = '❌ Failed to create notebook for research.';
            }
          }
          break;

        case 'create_audio':
          if (!params.notebookId) {
            result = '❌ Please provide a notebook ID or create a notebook first.\nExample: "generate podcast for notebook <id>"';
          } else {
            result = await this.tool.createAudio(params.notebookId);
            result = `🎙️ Podcast generation started!\n${result}`;
          }
          break;

        case 'create_video':
          if (!params.notebookId) {
            result = '❌ Please provide a notebook ID or create a notebook first.';
          } else {
            result = await this.tool.createVideo(params.notebookId);
            result = `🎬 Video generation started!\n${result}`;
          }
          break;

        case 'create_report':
          if (!params.notebookId) {
            result = '❌ Please provide a notebook ID or create a notebook first.';
          } else {
            result = await this.tool.createReport(params.notebookId);
            result = `📄 Report generation started!\n${result}`;
          }
          break;

        case 'check_status':
          if (!params.notebookId) {
            result = '❌ Please provide a notebook ID or create a notebook first.';
          } else {
            result = await this.tool.checkStudioStatus(params.notebookId);
            result = `📊 Studio status:\n${result}`;
          }
          break;

        case 'query_notebook':
          if (!params.notebookId) {
            result = '❌ Please provide a notebook ID.';
          } else if (!params.query) {
            result = '❌ Please provide a question.';
          } else {
            result = await this.tool.queryNotebook(params.notebookId, params.query);
            result = `💬 Query result:\n${result}`;
          }
          break;

        case 'help':
          result = this.getHelpMessage();
          break;

        default:
          result = '❓ I didn\'t understand that. Type "help" for available commands.';
      }
    } catch (error: any) {
      result = `❌ Error: ${error.message}`;
    }

    return {
      result,
      lastNotebookId: newNotebookId,
    };
  }

  /**
   * Generate response message
   */
  private async generateResponse(state: ChatState): Promise<Partial<ChatState>> {
    const aiMessage = new AIMessage(state.result || 'No result available.');
    return {
      messages: [aiMessage],
    };
  }

  /**
   * Get help message
   */
  private getHelpMessage(): string {
    return `
🤖 NotebookLM Chat Agent (Powered by Gemini CLI + LangGraph)

📚 Notebooks:
  • "list my notebooks" - Show all notebooks
  • "create notebook 'AI Research 2026'" - Create a new notebook

🔍 Research:
  • "research 'AI trends 2026'" - Start research and create notebook
  • "search for 'quantum computing'" - Same as research

🎙️ Content Generation:
  • "generate podcast" - Create audio (uses last notebook)
  • "create video" - Create video (uses last notebook)
  • "generate report" - Create report (uses last notebook)

📊 Status & Queries:
  • "check status" - Check generation status (uses last notebook)
  • "query 'What are the findings?'" - Ask questions (uses last notebook)

💡 Tips:
  • After creating/researching, you can generate content without specifying ID
  • Notebook IDs are remembered during the session
  • Natural language works! Try: "Can you list my notebooks?"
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
    // Add to conversation history
    this.conversationHistory.push(new HumanMessage(userMessage));

    const initialState: ChatState = {
      messages: [new HumanMessage(userMessage)],
      lastNotebookId: undefined,
    };

    const result = await this.graph.invoke(initialState);
    const lastMessage = result.messages[result.messages.length - 1];
    const response = lastMessage.content.toString();

    // Add response to history
    this.conversationHistory.push(new AIMessage(response));
    
    return response;
  }

  /**
   * Start interactive chat session
   */
  async startInteractiveChat() {
    console.log('🚀 NotebookLM LangGraph Chat Agent (Gemini CLI)');
    console.log('=' .repeat(60));
    console.log('Powered by: LangGraph.js + Gemini CLI + NotebookLM CLI');
    console.log('Type "help" for available commands, "exit" to quit\n');

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    let currentNotebookId: string | undefined;

    const askQuestion = () => {
      rl.question('\n💬 You: ', async (input) => {
        const userInput = input.trim();

        if (!userInput) {
          askQuestion();
          return;
        }

        if (userInput.toLowerCase() === 'exit' || userInput.toLowerCase() === 'quit') {
          console.log('\n👋 Goodbye! Thanks for using NotebookLM Chat Agent.');
          rl.close();
          return;
        }

        try {
          console.log('\n🤔 Processing...');
          const response = await this.chat(userInput);
          console.log(`\n🤖 Agent:\n${response}`);
        } catch (error: any) {
          console.error(`\n❌ Error: ${error.message}`);
        }

        askQuestion();
      });
    };

    askQuestion();
  }
}

// Run interactive chat if executed directly
if (require.main === module) {
  const agent = new NotebookLMGeminiChatAgent();
  agent.startInteractiveChat();
}

export default NotebookLMGeminiChatAgent;
