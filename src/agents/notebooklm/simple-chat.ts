import { NotebookLMTool } from './notebooklmAgent';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as readline from 'readline';
import { NotebookLMJsonValidator, NotebookLMResponse } from './json-validator';

const execAsync = promisify(exec);

/**
 * Simple NotebookLM Chat Agent
 * Uses Gemini CLI for understanding and NotebookLM CLI for operations
 */
export class SimpleNotebookLMChat {
  private tool: NotebookLMTool;
  private lastNotebookId?: string;
  private returnStructuredResponse: boolean = false;

  constructor(options?: { structuredResponse?: boolean }) {
    this.tool = new NotebookLMTool();
    this.returnStructuredResponse = options?.structuredResponse || false;
  }

  /**
   * Use Gemini CLI to understand user intent
   */
  private async understandWithGemini(userInput: string): Promise<{ intent: string; params: any }> {
    const systemPrompt = `You are an intent classifier for a NotebookLM assistant. 
Analyze the user's message and extract:
1. intent: one of [list_notebooks, create_notebook, start_research, create_audio, create_video, create_report, check_status, query_notebook, help, unknown]
2. params: relevant parameters (title, query, notebookId, etc.)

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
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error: any) {
      console.warn('⚠️  Gemini CLI unavailable, using pattern matching');
    }

    // Fallback to pattern matching
    return this.fallbackIntentDetection(userInput);
  }

  /**
   * Fallback intent detection
   */
  private fallbackIntentDetection(userInput: string): { intent: string; params: any } {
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
      params.notebookId = idMatch ? idMatch[0] : this.lastNotebookId;
    } else if (lowerInput.includes('video')) {
      intent = 'create_video';
      const idMatch = userInput.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : this.lastNotebookId;
    } else if (lowerInput.includes('report')) {
      intent = 'create_report';
      const idMatch = userInput.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : this.lastNotebookId;
    } else if (lowerInput.includes('status')) {
      intent = 'check_status';
      const idMatch = userInput.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : this.lastNotebookId;
    } else if (lowerInput.includes('query') || lowerInput.includes('ask')) {
      intent = 'query_notebook';
      const idMatch = userInput.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      params.notebookId = idMatch ? idMatch[0] : this.lastNotebookId;
      const queryMatch = userInput.match(/["']([^"']+)["']/);
      params.query = queryMatch ? queryMatch[1] : '';
    } else if (lowerInput.includes('help')) {
      intent = 'help';
    }

    return { intent, params };
  }

  /**
   * Format JSON response as tables
   */
  private formatJsonAsTables(jsonString: string): string {
    try {
      // Try to parse the JSON
      let data: any;
      
      // First try to parse the whole string
      try {
        data = JSON.parse(jsonString);
      } catch {
        // If that fails, try to extract JSON from the response
        const jsonMatch = jsonString.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          data = JSON.parse(jsonMatch[0]);
        } else {
          return jsonString; // Return as-is if no JSON found
        }
      }

      // If data has a 'value' property with 'answer', parse that
      if (data.value && data.value.answer) {
        try {
          const answerData = JSON.parse(data.value.answer);
          return this.formatDataStructure(answerData);
        } catch {
          return data.value.answer;
        }
      }

      return this.formatDataStructure(data);
    } catch (error) {
      // If formatting fails, return the original string
      return jsonString;
    }
  }

  /**
   * Format data structure recursively
   */
  private formatDataStructure(data: any, level: number = 0): string {
    const indent = '  '.repeat(level);
    let result = '';

    if (Array.isArray(data)) {
      data.forEach((item, index) => {
        if (typeof item === 'object' && item !== null) {
          // Check if it's a table structure
          const keys = Object.keys(item);
          if (keys.length === 1 && keys[0].startsWith('table')) {
            result += `\n${indent}📊 ${keys[0].toUpperCase()}\n${indent}${'='.repeat(50)}\n`;
            result += this.formatDataStructure(item[keys[0]], level);
          } else {
            result += this.formatDataStructure(item, level);
          }
        } else {
          result += `${indent}${index + 1}. ${item}\n`;
        }
      });
    } else if (typeof data === 'object' && data !== null) {
      const entries = Object.entries(data);
      
      // Check if this is a table row (has multiple simple key-value pairs)
      const isTableRow = entries.every(([k, v]) => typeof v !== 'object');
      
      if (isTableRow) {
        // Format as key-value pairs
        entries.forEach(([key, value]) => {
          const displayKey = key.padEnd(25);
          const displayValue = String(value).substring(0, 100);
          result += `${indent}${displayKey}: ${displayValue}\n`;
        });
        result += `${indent}${'-'.repeat(50)}\n`;
      } else {
        // Nested structure
        entries.forEach(([key, value]) => {
          if (Array.isArray(value)) {
            result += `\n${indent}📋 ${key}\n${indent}${'='.repeat(50)}\n`;
            result += this.formatDataStructure(value, level + 1);
          } else if (typeof value === 'object' && value !== null) {
            result += `\n${indent}📌 ${key}\n`;
            result += this.formatDataStructure(value, level + 1);
          } else {
            result += `${indent}${key}: ${value}\n`;
          }
        });
      }
    } else {
      result += `${indent}${data}\n`;
    }

    return result;
  }

  /**
   * Execute command based on intent
   */
  private async executeCommand(intent: string, params: any): Promise<string> {
    let result = '';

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
            this.lastNotebookId = idMatch[0];
            result = `✅ Notebook created!\n${result}\n\n💡 Notebook ID saved. You can now use "generate podcast" without specifying the ID.`;
          }
          break;

        case 'start_research':
          if (!params.query) {
            result = '❌ Please specify what you want to research.\nExample: "research \'AI trends 2026\'"';
          } else {
            const nbResult = await this.tool.createNotebook(`Research: ${params.query}`);
            const nbId = nbResult.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
            if (nbId) {
              this.lastNotebookId = nbId[0];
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
          // If notebook title is provided, find the ID first
          if (params.notebookTitle && !params.notebookId) {
            try {
              const notebooksJson = await this.tool.listNotebooks();
              const notebooks = JSON.parse(notebooksJson);
              
              // Clean and normalize the title for matching
              // Remove extra spaces and normalize
              const normalizeTitle = (title: string) => {
                return title.trim().toLowerCase().replace(/\s+/g, ' ');
              };
              
              const cleanTitle = normalizeTitle(params.notebookTitle);
              
              // Calculate similarity score between two strings
              const calculateSimilarity = (str1: string, str2: string): number => {
                const longer = str1.length > str2.length ? str1 : str2;
                const shorter = str1.length > str2.length ? str2 : str1;
                
                if (longer.length === 0) return 1.0;
                
                // Check if shorter is contained in longer
                if (longer.includes(shorter)) return 0.9;
                
                // Count matching words
                const words1 = str1.split(' ');
                const words2 = str2.split(' ');
                const matchingWords = words1.filter(w => words2.includes(w)).length;
                const totalWords = Math.max(words1.length, words2.length);
                
                return matchingWords / totalWords;
              };
              
              // Find best matching notebook
              let bestMatch: any = null;
              let bestScore = 0;
              
              notebooks.forEach((nb: any) => {
                if (!nb.title) return;
                const nbTitle = normalizeTitle(nb.title);
                
                // Exact match gets highest score
                if (nbTitle === cleanTitle) {
                  bestMatch = nb;
                  bestScore = 1.0;
                  return;
                }
                
                // Calculate similarity
                const score = calculateSimilarity(nbTitle, cleanTitle);
                if (score > bestScore) {
                  bestScore = score;
                  bestMatch = nb;
                }
              });
              
              // Accept match if similarity is above 50%
              if (bestMatch && bestScore >= 0.5) {
                params.notebookId = bestMatch.id;
                result = `📚 Found notebook: "${bestMatch.title}"\n   ID: ${bestMatch.id}\n   Match score: ${(bestScore * 100).toFixed(0)}%\n\n`;
              } else {
                result = `❌ No good match found for "${params.notebookTitle}".\n\n📚 Available notebooks:\n`;
                notebooks.slice(0, 10).forEach((nb: any) => {
                  const nbTitle = normalizeTitle(nb.title || '(Untitled)');
                  const score = calculateSimilarity(nbTitle, cleanTitle);
                  result += `  • ${nb.title || '(Untitled)'} (${(score * 100).toFixed(0)}% match)\n    ID: ${nb.id}\n`;
                });
                if (notebooks.length > 10) {
                  result += `  ... and ${notebooks.length - 10} more\n`;
                }
                break;
              }
            } catch (error: any) {
              result = `❌ Error finding notebook: ${error.message}`;
              break;
            }
          }
          
          if (!params.notebookId) {
            result = '❌ Please provide a notebook ID or title.';
          } else if (!params.query) {
            result = '❌ Please provide a question.';
          } else {
            const queryResult = await this.tool.queryNotebook(params.notebookId, params.query);
            
            // Try to format as tables if JSON response
            const formattedResult = this.formatJsonAsTables(queryResult);
            result += `💬 Query result:\n${formattedResult}`;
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

    return result;
  }

  /**
   * Get help message
   */
  private getHelpMessage(): string {
    return `
🤖 NotebookLM Chat Agent (Gemini CLI + NotebookLM CLI)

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
   * Process a user message and return structured response for API
   */
  async chatStructured(userMessage: string): Promise<NotebookLMResponse> {
    try {
      // Understand intent
      const { intent, params } = await this.understandWithGemini(userMessage);
      
      // Handle query_notebook intent
      if (intent === 'query_notebook') {
        // Find notebook by title
        if (params.notebookTitle && !params.notebookId) {
          try {
            const notebooksJson = await this.tool.listNotebooks();
            const notebooks = JSON.parse(notebooksJson);
            
            const normalizeTitle = (title: string) => {
              return title.trim().toLowerCase().replace(/\s+/g, ' ');
            };
            
            const cleanTitle = normalizeTitle(params.notebookTitle);
            
            const calculateSimilarity = (str1: string, str2: string): number => {
              const longer = str1.length > str2.length ? str1 : str2;
              const shorter = str1.length > str2.length ? str2 : str1;
              
              if (longer.length === 0) return 1.0;
              if (longer.includes(shorter)) return 0.9;
              
              const words1 = str1.split(' ');
              const words2 = str2.split(' ');
              const matchingWords = words1.filter(w => words2.includes(w)).length;
              const totalWords = Math.max(words1.length, words2.length);
              
              return matchingWords / totalWords;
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
              params.notebookId = bestMatch.id;
              
              // Execute query
              if (params.query) {
                const queryResult = await this.tool.queryNotebook(params.notebookId, params.query);
                
                // Validate and clean JSON
                const validation = NotebookLMJsonValidator.validateAndClean(queryResult);
                
                if (validation.isValid) {
                  const dataType = NotebookLMJsonValidator.getDataType(validation.data);
                  const tableMetadata = dataType === 'table' || dataType === 'nested'
                    ? NotebookLMJsonValidator.extractTableMetadata(validation.data)
                    : null;
                  
                  return {
                    success: true,
                    notebookId: bestMatch.id,
                    notebookTitle: bestMatch.title,
                    matchScore: bestScore,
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
                } else {
                  return {
                    success: false,
                    notebookId: bestMatch.id,
                    notebookTitle: bestMatch.title,
                    matchScore: bestScore,
                    validation: {
                      isValid: validation.isValid,
                      errors: validation.errors,
                      warnings: validation.warnings,
                    },
                    rawResponse: queryResult,
                    error: `JSON validation failed: ${validation.errors.join(', ')}`,
                  };
                }
              }
            }
            
            return {
              success: false,
              error: `No good match found for "${params.notebookTitle}"`,
            };
          } catch (error: any) {
            return {
              success: false,
              error: `Error finding notebook: ${error.message}`,
            };
          }
        }
      }
      
      // For other intents, fall back to regular chat
      const result = await this.chat(userMessage);
      return {
        success: true,
        data: result,
        dataType: 'primitive',
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Process a user message
   */
  async chat(userMessage: string): Promise<string> {
    // Understand intent
    const { intent, params } = await this.understandWithGemini(userMessage);
    
    // Execute command
    const result = await this.executeCommand(intent, params);
    
    return result;
  }

  /**
   * Start interactive chat session
   */
  async startInteractiveChat() {
    console.log('🚀 NotebookLM Chat Agent');
    console.log('=' .repeat(60));
    console.log('Powered by: Gemini CLI + NotebookLM CLI');
    console.log('Type "help" for available commands, "exit" to quit\n');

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
  const agent = new SimpleNotebookLMChat();
  agent.startInteractiveChat();
}

export default SimpleNotebookLMChat;
