/**
 * NotebookLM LangGraph Workflow
 * 3 Nodes: Query Analyst → CLI Executor → Validator
 */

import { StateGraph, END, START } from '@langchain/langgraph';
import { BaseMessage, HumanMessage, AIMessage } from '@langchain/core/messages';
import { NotebookLMTool } from './notebooklmAgent';

interface NotebookLMState {
  userMessage: string;
  notebooks: Array<{ id: string; title: string }>;
  selectedNotebook: string | null;
  selectedNotebookTitle: string | null;
  query: string;
  cliResponse: any;
  jsonStatus: 'valid' | 'invalid';
  validatedJson: any;
  error: string | null;
  model?: string;
}

export class NotebookLMWorkflow {
  private graph: any;
  private tool: NotebookLMTool;
  private apiKeys: string[];
  private currentKeyIndex: number = 0;

  constructor() {
    this.tool = new NotebookLMTool();
    this.apiKeys = [
      'AIzaSyAXJautjdOLXFfnc3erAaRd8lWg7rJ0zxE',
      'AIzaSyCQ8g3vPR3akxlYdbYpU6I9aEw-pNewTTY',
      'AIzaSyC-BHUtt7QSV0s5_0HIQq4r5ntxp8raNZE',
      'AIzaSyCaa-MKf6LWrWmSEKqpBbsccu4eG0N7fPY',
      'AIzaSyAJ2a6JXOcieckY5I-FsU_kCEmHt4DyqNE',
      'AIzaSyAqckPRhB4Qe_zXLC9hlZ7satGxMBO4tJ0',
      'AIzaSyBPFExSMTf8pMxggQVdBoSgT1P2luY8g_E',
      'AIzaSyADwsXx05vGHpAj2TzSSNacslAXeOy4IBM',
    ];
    this.graph = this.buildGraph();
  }

  private getNextApiKey(): string {
    const key = this.apiKeys[this.currentKeyIndex];
    this.currentKeyIndex = (this.currentKeyIndex + 1) % this.apiKeys.length;
    return key;
  }

  private buildGraph() {
    const workflow = new StateGraph<NotebookLMState>({
      channels: {
        userMessage: { value: (l: string, r: string) => r || l, default: (): string => '' },
        notebooks: { value: (l: any[], r: any[]): any[] => r || l, default: (): any[] => [] },
        selectedNotebook: { value: (l: string | null, r: string | null): string | null => r !== undefined ? r : l, default: (): null => null },
        selectedNotebookTitle: { value: (l: string | null, r: string | null): string | null => r !== undefined ? r : l, default: (): null => null },
        query: { value: (l: string, r: string) => r || l, default: (): string => '' },
        cliResponse: { value: (l: any, r: any): any => r || l, default: (): null => null },
        jsonStatus: { value: (l: 'valid' | 'invalid', r: 'valid' | 'invalid'): 'valid' | 'invalid' => r || l, default: (): 'valid' | 'invalid' => 'invalid' },
        validatedJson: { value: (l: any, r: any): any => r || l, default: (): null => null },
        error: { value: (l: string | null, r: string | null): string | null => r !== undefined ? r : l, default: (): null => null },
        model: { value: (l?: string, r?: string) => r || l, default: (): string => 'gemini-2.5-flash' },
      },
    });

    // @ts-ignore - Excessive stack depth comparing types (LangGraph internal typing issue)
    workflow.addNode('query_analyst', this.queryAnalyst.bind(this));
    workflow.addNode('cli_executor', this.cliExecutor.bind(this));
    workflow.addNode('validator', this.validator.bind(this));

    workflow.addEdge(START as any, 'query_analyst' as any);
    workflow.addConditionalEdges('query_analyst' as any, this.shouldExecuteCLI.bind(this), {
      execute: 'cli_executor' as any,
      skip: END as any,
    });
    workflow.addEdge('cli_executor' as any, 'validator' as any);
    workflow.addEdge('validator' as any, END as any);

    return workflow.compile();
  }

  /**
   * NODE 1: Query Analyst
   * - Analyze user request
   * - List notebooks
   * - Find matching notebook by fuzzy search
   */
  private async queryAnalyst(state: NotebookLMState): Promise<Partial<NotebookLMState>> {
    console.log('🔍 NODE 1: Query Analyst');
    
    try {
      // List notebooks
      const notebooksJson = await this.tool.listNotebooks();
      const notebooks = JSON.parse(notebooksJson);
      
      console.log(`   Found ${notebooks.length} notebooks`);

      // Check if user wants to list notebooks
      const lowerMessage = state.userMessage.toLowerCase();
      if (lowerMessage.includes('list') || lowerMessage.includes('liste')) {
        return {
          notebooks,
          validatedJson: { type: 'notebook_list', notebooks },
          jsonStatus: 'valid',
        };
      }

      // Extract notebook title and query from user message
      const notebookMatch = state.userMessage.match(/notebook\s*["']([^"']+)["']/i) ||
                           state.userMessage.match(/au notebook\s*["']([^"']+)["']/i);
      
      if (!notebookMatch) {
        return {
          error: 'Please specify a notebook title in your request',
          validatedJson: { type: 'error', message: 'No notebook title found' },
          jsonStatus: 'valid',
        };
      }

      const requestedTitle = notebookMatch[1];
      console.log(`   Looking for notebook: "${requestedTitle}"`);

      // Fuzzy search for notebook
      const match = this.findBestMatch(requestedTitle, notebooks);
      
      if (!match) {
        return {
          error: `No matching notebook found for "${requestedTitle}"`,
          validatedJson: { type: 'error', message: `No match for "${requestedTitle}"` },
          jsonStatus: 'valid',
        };
      }

      console.log(`   ✓ Found: "${match.notebook.title}" (score: ${(match.score * 100).toFixed(0)}%)`);

      // Extract query
      const queryMatches = state.userMessage.match(/["']([^"']+)["']/g);
      const query = queryMatches && queryMatches.length > 1 
        ? queryMatches[queryMatches.length - 1].replace(/["']/g, '')
        : '';

      if (!query) {
        return {
          error: 'Please specify a query',
          validatedJson: { type: 'error', message: 'No query found' },
          jsonStatus: 'valid',
        };
      }

      console.log(`   Query: "${query}"`);

      return {
        notebooks,
        selectedNotebook: match.notebook.id,
        selectedNotebookTitle: match.notebook.title,
        query,
      };
    } catch (error: any) {
      console.error('   ❌ Error:', error.message);
      return {
        error: error.message,
        validatedJson: { type: 'error', message: error.message },
        jsonStatus: 'valid',
      };
    }
  }

  /**
   * Fuzzy search for best matching notebook
   */
  private findBestMatch(title: string, notebooks: any[]): { notebook: any; score: number } | null {
    const normalize = (t: string) => t.trim().toLowerCase().replace(/\s+/g, ' ');
    const cleanTitle = normalize(title);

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
      const nbTitle = normalize(nb.title);
      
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
  }

  /**
   * Conditional edge: Should we execute CLI?
   */
  private shouldExecuteCLI(state: NotebookLMState): string {
    if (state.error || !state.selectedNotebook || !state.query) {
      return 'skip';
    }
    return 'execute';
  }

  /**
   * NODE 2: CLI Executor
   * - Execute NotebookLM CLI with exact notebook ID
   */
  private async cliExecutor(state: NotebookLMState): Promise<Partial<NotebookLMState>> {
    console.log('⚙️  NODE 2: CLI Executor');
    console.log(`   Notebook: ${state.selectedNotebookTitle}`);
    console.log(`   Query: "${state.query}"`);

    try {
      const response = await this.tool.queryNotebook(state.selectedNotebook!, state.query);
      console.log('   ✓ CLI execution successful');

      // Try to parse as JSON
      try {
        const parsed = JSON.parse(response);
        return {
          cliResponse: parsed,
          jsonStatus: 'valid',
        };
      } catch {
        // Not valid JSON, needs validation
        return {
          cliResponse: response,
          jsonStatus: 'invalid',
        };
      }
    } catch (error: any) {
      console.error('   ❌ CLI Error:', error.message);
      return {
        error: error.message,
        jsonStatus: 'invalid',
      };
    }
  }

  /**
   * NODE 3: Validator
   * - Validate JSON response
   * - If invalid, use Gemini Structured Output to fix
   */
  private async validator(state: NotebookLMState): Promise<Partial<NotebookLMState>> {
    console.log('✅ NODE 3: Validator');

    if (state.jsonStatus === 'valid' && state.cliResponse) {
      console.log('   JSON already valid, no correction needed');
      return {
        validatedJson: {
          type: 'query_response',
          notebookId: state.selectedNotebook,
          notebookTitle: state.selectedNotebookTitle,
          answer: state.cliResponse.answer || state.cliResponse,
          sources: state.cliResponse.sources || [],
        },
      };
    }

    console.log('   JSON invalid, using Gemini to correct...');

    try {
      const apiKey = this.getNextApiKey();
      const model = state.model || 'gemini-2.5-flash';

      const prompt = `You are a JSON validator. The following response from NotebookLM CLI needs to be converted to valid JSON.

Original response:
${typeof state.cliResponse === 'string' ? state.cliResponse : JSON.stringify(state.cliResponse)}

Convert this to a valid JSON object with this structure:
{
  "answer": "the main answer text",
  "sources": [
    {
      "title": "source title",
      "content": "source excerpt"
    }
  ]
}

Return ONLY valid JSON, no other text.`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 8192,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.statusText}`);
      }

      const data: any = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const validated = JSON.parse(text);

      console.log('   ✓ JSON corrected successfully');

      return {
        validatedJson: {
          type: 'query_response',
          notebookId: state.selectedNotebook,
          notebookTitle: state.selectedNotebookTitle,
          ...validated,
        },
        jsonStatus: 'valid',
      };
    } catch (error: any) {
      console.error('   ❌ Validation error:', error.message);
      
      // Return raw response as fallback
      return {
        validatedJson: {
          type: 'query_response',
          notebookId: state.selectedNotebook,
          notebookTitle: state.selectedNotebookTitle,
          answer: typeof state.cliResponse === 'string' ? state.cliResponse : JSON.stringify(state.cliResponse),
          sources: [],
          validationError: error.message,
        },
        jsonStatus: 'valid',
      };
    }
  }

  /**
   * Execute the workflow
   */
  async execute(userMessage: string, model?: string): Promise<any> {
    const initialState: NotebookLMState = {
      userMessage,
      notebooks: [],
      selectedNotebook: null,
      selectedNotebookTitle: null,
      query: '',
      cliResponse: null,
      jsonStatus: 'invalid',
      validatedJson: null,
      error: null,
      model: model || 'gemini-2.5-flash',
    };

    console.log('🚀 Starting NotebookLM Workflow');
    console.log('=' .repeat(60));

    const result = await this.graph.invoke(initialState);

    console.log('=' .repeat(60));
    console.log('✅ Workflow completed\n');

    return result.validatedJson;
  }
}
