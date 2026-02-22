import { StateGraph, END, START } from '@langchain/langgraph';
import { BaseMessage, HumanMessage, AIMessage } from '@langchain/core/messages';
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
 * Version 2: With Fuzzy Search + JSON Validation + Structured Responses
 */
export class NotebookLMGeminiChatAgentV2 {
  private tool: NotebookLMTool;
  private graph: any;
  private conversationHistory: BaseMessage[] = [];
  private lastNotebookId?: string;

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
        structuredResponse: {
          value: (left?: NotebookLMResponse, right?: NotebookLMResponse) => right || left,
          default: (): NotebookLMResponse | undefined => undefined,
        },
        lastNotebookId: {
          value: (left?: string, right?: string) => right || left,
          default: (): string | undefined => undefined,
        },
        returnStructured: {
          value: (left?: boolean, right?: boolean) => right !== undefined ? right : left,
          default: (): boolean => false,
        },
      },
    });

    // Add nodes
    workflow.addNode('understand', this.understandWithGemini.bind(this));
    workflow.addNode('execute', this.executeCommand.bind(this));
    workflow.addNode('respond', this.generateResponse.bind(this));

    // Add edges
    workflow.addEdge(START, 'understand' as any);
    workflow.addEdge('understand' as any, 'execute' as any);
    workflow.addEdge('execute' as any, 'respond' as any);
    workflow.addEdge('respond' as any, END);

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
2. params: relevant parameters (title, query, notebookId, notebookTitle, etc.)

Respond ONLY with valid JSON in this format:
{"intent": "intent_name", "params": {"key": "value"}}

User message: "${userInput}"`;

    try {
      const { stdout } = await execAsync(`gemini-cli "${systemPrompt.replace(/"/g, '\\"')}"`, {
        timeout: 30000,
        maxBuffer: 1024 * 1024,
      });

      const jsonMatch = stdout.match(/\{[^}]+\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          intent: parsed.intent,
          params: parsed.params || {},
        };
      }
    } catch (error: any) {
      console.warn('⚠️  Gemini CLI unavailable, using pattern matching');
    }

    // Fallback to pattern matching
    return this.fallbackIntentDetection(userInput, state.lastNotebookId);
  }

  /**
   * Fallback intent detection with French support
   */
  private fallbackIntentDetection(userInput: string, lastNotebookId?: string): Partial<ChatState> {
    const lowerInput = userInput.toLowerCase();
    let intent = 'unknown';
    let params: any = {};

    // Detect query to specific notebook (French: "envoie la requete", "requête")
    if ((lowerInput.includes('requete') || lowerInput.includes('requête') || lowerInput.includes('envoie')) && 
        (lowerInput.includes('notebook') || lowerInput.includes('au notebook'))) {
      intent = 'query_notebook';
      
      const notebookMatch = userInput.match(/notebook\s*["']([^"']+)["']/i) || 
                           userInput.match(/au notebook\s*["']([^"']+)["']/i);
      
      if (notebookMatch) {
        params.notebookTitle = notebookMatch[1];
      }
      
      const queryMatches = userInput.match(/["']([^"']+)["']/g);
      if (queryMatches && queryMatches.length > 1) {
        params.query = queryMatches[queryMatches.length - 1].replace(/["']/g, '');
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
    } else if (lowerInput.includes('help')) {
      intent = 'help';
    }

    return { intent, params };
  }

  /**
   * Fuzzy search for notebook by title
   */
  private async findNotebookByTitle(title: string): Promise<{ notebook: any; score: number } | null> {
    try {
      const notebooksJson = await this.tool.listNotebooks();
      const notebooks = JSON.parse(notebooksJson);
      
      const normalizeTitle = (t: string) => t.trim().toLowerCase().replace(/\s+/g, ' ');
      const cleanTitle = normalizeTitle(title);
      
      const calculateSimilarity = (str1: string, str2: string): number => {
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;
        
        if (longer.length === 0) return 1.0;
        if (longer.includes(shorter)) return 0.9;
        
        const words1 = str1.split(' ');
        const words2 = str2.split(' ');
        const matchingWords = words1.filter(w => words2.includes(w)).length;
        return matchingWords / Math.max(words1.length, words2.length);
      };
      
      let bestMatch: any = null;
      let bestScore = 0;
      
      notebooks.forEach((nb: any) => {
        if (!nb.title) return;
        const nbTitle = normalizeTitle(nb.title);
        
        if (nbTitle === cleanTitle) {
          bestMatch = nb;
          bestScore = 1.0;
          return;
        }
        
        const score = calculateSimilarity(nbTitle, cleanTitle);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = nb;
        }
      });
      
      if (bestMatch && bestScore >= 0.5) {
        return { notebook: bestMatch, score: bestScore };
      }
      
      return null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Execute command with fuzzy search and JSON validation
   */
  private async executeCommand(state: ChatState): Promise<Partial<ChatState>> {
    const { intent, params, returnStructured } = state;
    let result = '';
    let structuredResponse: NotebookLMResponse | undefined;
    let newNotebookId = state.lastNotebookId || this.lastNotebookId;

    try {
      switch (intent) {
        case 'query_notebook':
          // Find notebook by title if provided
          if (params.notebookTitle && !params.notebookId) {
            const match = await this.findNotebookByTitle(params.notebookTitle);
            
            if (match) {
              params.notebookId = match.notebook.id;
              
              if (params.query) {
                const queryResult = await this.tool.queryNotebook(params.notebookId, params.query);
                
                // Validate and clean JSON
                const validation = NotebookLMJsonValidator.validateAndClean(queryResult);
                
                if (returnStructured && validation.isValid) {
                  const dataType = NotebookLMJsonValidator.getDataType(validation.data);
                  const tableMetadata = dataType === 'table' || dataType === 'nested'
                    ? NotebookLMJsonValidator.extractTableMetadata(validation.data)
                    : null;
                  
                  structuredResponse = {
                    success: true,
                    notebookId: match.notebook.id,
                    notebookTitle: match.notebook.title,
                    matchScore: match.score,
                    data: validation.data,
                    dataType,
                    tableMetadata,
                    validation: {
                      isValid: validation.isValid,
                      errors: validation.errors,
                      warnings: validation.warnings,
                    },
                    rawResponse: queryResult,
                  };
                  
                  result = JSON.stringify(structuredResponse, null, 2);
                } else {
                  result = `📚 Found notebook: "${match.notebook.title}"\n   ID: ${match.notebook.id}\n   Match score: ${(match.score * 100).toFixed(0)}%\n\n💬 Query result:\n${queryResult}`;
                }
              }
            } else {
              result = `❌ No good match found for "${params.notebookTitle}"`;
            }
          } else if (params.notebookId && params.query) {
            const queryResult = await this.tool.queryNotebook(params.notebookId, params.query);
            result = `💬 Query result:\n${queryResult}`;
          } else {
            result = '❌ Please provide notebook title/ID and query';
          }
          break;

        case 'list_notebooks':
          result = await this.tool.listNotebooks();
          result = `📚 Your notebooks:\n${result}`;
          break;

        case 'create_notebook':
          result = await this.tool.createNotebook(params.title);
          const idMatch = result.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
          if (idMatch) {
            newNotebookId = idMatch[0];
            this.lastNotebookId = newNotebookId;
            result = `✅ Notebook created!\n${result}`;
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
      if (returnStructured) {
        structuredResponse = {
          success: false,
          error: error.message,
        };
      }
    }

    return {
      result,
      structuredResponse,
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
🤖 NotebookLM LangGraph Agent V2 (Fuzzy Search + JSON Validation)

📚 Notebooks:
  • "list my notebooks" - Show all notebooks
  • "create notebook 'Title'" - Create a new notebook

🔍 Query (with Fuzzy Search):
  • "query notebook 'Framework Audit' 'question'" - Query by title
  • "envoie la requete au notebook 'Title' : 'question'" - French support

💡 Features:
  • Fuzzy search: Tolerates typos and extra spaces
  • JSON validation: Cleans and validates responses
  • Structured responses: Returns clean JSON for frontend

Examples:
  > query notebook "Framework for Internal Audit" "programme de travail"
  > envoie la requete au notebook "Framework" : "controles bancaires"
`;
  }

  /**
   * Process a user message
   */
  async chat(userMessage: string, returnStructured: boolean = false): Promise<string | NotebookLMResponse> {
    this.conversationHistory.push(new HumanMessage(userMessage));

    const initialState: ChatState = {
      messages: [new HumanMessage(userMessage)],
      lastNotebookId: this.lastNotebookId,
      returnStructured,
    };

    const result = await this.graph.invoke(initialState);
    
    if (returnStructured && result.structuredResponse) {
      return result.structuredResponse;
    }
    
    const lastMessage = result.messages[result.messages.length - 1];
    const response = lastMessage.content.toString();

    this.conversationHistory.push(new AIMessage(response));
    this.lastNotebookId = result.lastNotebookId;
    
    return response;
  }

  /**
   * Start interactive chat session
   */
  async startInteractiveChat() {
    console.log('🚀 NotebookLM LangGraph Agent V2');
    console.log('=' .repeat(60));
    console.log('Features: Fuzzy Search + JSON Validation + Structured Responses');
    console.log('Type "help" for commands, "exit" to quit\n');

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const askQuestion = () => {
      rl.question('\n💬 You: ', async (input) => {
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
          console.log('\n🤔 Processing...');
          const response = await this.chat(userInput);
          console.log(`\n🤖 Agent:\n${typeof response === 'string' ? response : JSON.stringify(response, null, 2)}`);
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
  const agent = new NotebookLMGeminiChatAgentV2();
  agent.startInteractiveChat();
}

export default NotebookLMGeminiChatAgentV2;
