import { exec, spawn } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * NotebookLM CLI Tool
 * Executes NotebookLM CLI commands
 */
export class NotebookLMTool {
  private nlmPath: string;
  private pythonEncoding: string;

  constructor() {
    this.nlmPath = 'C:\\Users\\LEADER\\AppData\\Roaming\\Python\\Python314\\Scripts';
    this.pythonEncoding = 'utf-8';
  }

  /**
   * Execute a NotebookLM CLI command with arguments
   */
  async executeWithArgs(args: string[]): Promise<string> {
    return new Promise((resolve, reject) => {
      const env = {
        ...process.env,
        PATH: `${process.env.PATH};${this.nlmPath}`,
        PYTHONIOENCODING: this.pythonEncoding,
      };

      const child = spawn('nlm', args, {
        env,
        shell: true,
        timeout: 120000,
      });

      let stdout = '';
      let stderr = '';

      child.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        if (code !== 0 && !stderr.includes('Update available')) {
          reject(new Error(`NotebookLM CLI error: ${stderr || stdout}`));
        } else {
          resolve(stdout);
        }
      });

      child.on('error', (error) => {
        reject(new Error(`NotebookLM CLI error: ${error.message}`));
      });
    });
  }

  /**
   * Execute a NotebookLM CLI command
   */
  async execute(command: string): Promise<string> {
    try {
      const env = {
        ...process.env,
        PATH: `${process.env.PATH};${this.nlmPath}`,
        PYTHONIOENCODING: this.pythonEncoding,
      };

      const { stdout, stderr } = await execAsync(command, {
        env,
        shell: 'powershell.exe',
        timeout: 120000, // 2 minutes timeout
        maxBuffer: 10 * 1024 * 1024, // 10MB buffer
      });

      if (stderr && !stderr.includes('Update available')) {
        console.warn('NotebookLM CLI stderr:', stderr);
      }

      return stdout;
    } catch (error: any) {
      throw new Error(`NotebookLM CLI error: ${error.message}\nStderr: ${error.stderr || 'N/A'}`);
    }
  }

  /**
   * List all notebooks
   */
  async listNotebooks(): Promise<string> {
    return this.execute('nlm notebook list --json');
  }

  /**
   * Create a new notebook
   */
  async createNotebook(title: string): Promise<string> {
    return this.executeWithArgs(['notebook', 'create', title]);
  }

  /**
   * Get notebook details
   */
  async getNotebook(notebookId: string): Promise<string> {
    return this.execute(`nlm notebook get ${notebookId}`);
  }

  /**
   * Add a URL source to a notebook
   */
  async addUrlSource(notebookId: string, url: string, wait: boolean = false): Promise<string> {
    const waitFlag = wait ? '--wait' : '';
    return this.execute(`nlm source add ${notebookId} --url "${url}" ${waitFlag}`);
  }

  /**
   * Start research
   */
  async startResearch(query: string, notebookId: string, mode: 'fast' | 'deep' = 'fast'): Promise<string> {
    return this.execute(`nlm research start "${query}" --notebook-id ${notebookId} --mode ${mode}`);
  }

  /**
   * Check research status
   */
  async checkResearchStatus(notebookId: string): Promise<string> {
    return this.execute(`nlm research status ${notebookId} --max-wait 0`);
  }

  /**
   * Import research sources
   */
  async importResearchSources(notebookId: string, taskId: string): Promise<string> {
    return this.execute(`nlm research import ${notebookId} ${taskId}`);
  }

  /**
   * Create audio podcast
   */
  async createAudio(notebookId: string, format: string = 'deep_dive'): Promise<string> {
    return this.execute(`nlm audio create ${notebookId} --format ${format} --confirm`);
  }

  /**
   * Create video
   */
  async createVideo(notebookId: string, format: string = 'explainer'): Promise<string> {
    return this.execute(`nlm video create ${notebookId} --format ${format} --confirm`);
  }

  /**
   * Create report
   */
  async createReport(notebookId: string, format: string = 'Briefing Doc'): Promise<string> {
    return this.execute(`nlm report create ${notebookId} --format "${format}" --confirm`);
  }

  /**
   * Check studio status
   */
  async checkStudioStatus(notebookId: string): Promise<string> {
    return this.execute(`nlm studio status ${notebookId}`);
  }

  /**
   * Query notebook
   */
  async queryNotebook(notebookId: string, query: string): Promise<string> {
    return this.execute(`nlm notebook query ${notebookId} "${query}"`);
  }

  /**
   * Check authentication status
   */
  async checkAuth(): Promise<string> {
    return this.execute('nlm login --check');
  }

  /**
   * Get server info
   */
  async getServerInfo(): Promise<string> {
    return this.execute('nlm --version');
  }
}

/**
 * NotebookLM Agent
 * Provides high-level interface for NotebookLM operations
 */
export class NotebookLMAgent {
  private tool: NotebookLMTool;

  constructor() {
    this.tool = new NotebookLMTool();
  }

  /**
   * Process user request and execute appropriate NotebookLM command
   */
  async processRequest(userMessage: string): Promise<string> {
    const lowerMessage = userMessage.toLowerCase();

    try {
      // List notebooks
      if (lowerMessage.includes('list') && lowerMessage.includes('notebook')) {
        const result = await this.tool.listNotebooks();
        return `Here are your NotebookLM notebooks:\n${result}`;
      }

      // Create notebook
      if (lowerMessage.includes('create') && lowerMessage.includes('notebook')) {
        const titleMatch = userMessage.match(/["']([^"']+)["']|create notebook (.+)/i);
        const title = titleMatch ? (titleMatch[1] || titleMatch[2]).trim() : 'New Notebook';
        const result = await this.tool.createNotebook(title);
        return `Notebook created successfully:\n${result}`;
      }

      // Start research
      if (lowerMessage.includes('research') || lowerMessage.includes('search')) {
        const queryMatch = userMessage.match(/["']([^"']+)["']|research (.+)|search (.+)/i);
        const query = queryMatch ? (queryMatch[1] || queryMatch[2] || queryMatch[3]).trim() : '';
        
        if (!query) {
          return 'Please specify what you want to research. Example: "Research AI trends 2026"';
        }

        // For now, create a new notebook for research
        const notebookResult = await this.tool.createNotebook(`Research: ${query}`);
        const notebookId = this.extractNotebookId(notebookResult);
        
        if (!notebookId) {
          return 'Failed to create notebook for research.';
        }

        const researchResult = await this.tool.startResearch(query, notebookId, 'fast');
        return `Research started:\n${researchResult}\n\nNotebook ID: ${notebookId}`;
      }

      // Generate podcast
      if (lowerMessage.includes('podcast') || lowerMessage.includes('audio')) {
        const notebookIdMatch = userMessage.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
        const notebookId = notebookIdMatch ? notebookIdMatch[0] : null;
        
        if (!notebookId) {
          return 'Please provide a notebook ID. Example: "Generate podcast for notebook abc123-..."';
        }

        const result = await this.tool.createAudio(notebookId);
        return `Podcast generation started:\n${result}`;
      }

      // Check status
      if (lowerMessage.includes('status') || lowerMessage.includes('check')) {
        const notebookIdMatch = userMessage.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
        const notebookId = notebookIdMatch ? notebookIdMatch[0] : null;
        
        if (!notebookId) {
          return 'Please provide a notebook ID. Example: "Check status of notebook abc123-..."';
        }

        const result = await this.tool.checkStudioStatus(notebookId);
        return `Studio status:\n${result}`;
      }

      // Query notebook
      if (lowerMessage.includes('query') || lowerMessage.includes('ask') || lowerMessage.includes('question')) {
        const notebookIdMatch = userMessage.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
        const notebookId = notebookIdMatch ? notebookIdMatch[0] : null;
        
        if (!notebookId) {
          return 'Please provide a notebook ID and your question.';
        }

        const queryMatch = userMessage.match(/["']([^"']+)["']/);
        const query = queryMatch ? queryMatch[1] : userMessage.replace(notebookId, '').trim();
        
        const result = await this.tool.queryNotebook(notebookId, query);
        return `Query result:\n${result}`;
      }

      // Check auth
      if (lowerMessage.includes('auth') || lowerMessage.includes('login')) {
        const result = await this.tool.checkAuth();
        return `Authentication status:\n${result}`;
      }

      // Default: show help
      return this.getHelpMessage();
    } catch (error: any) {
      return `Error: ${error.message}`;
    }
  }

  /**
   * Extract notebook ID from JSON response
   */
  private extractNotebookId(jsonResponse: string): string | null {
    try {
      const data = JSON.parse(jsonResponse);
      return data.notebook_id || data.id || null;
    } catch {
      const match = jsonResponse.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i);
      return match ? match[0] : null;
    }
  }

  /**
   * Get help message
   */
  private getHelpMessage(): string {
    return `
NotebookLM Agent - Available Commands:

📚 Notebooks:
- "List my notebooks" - Show all notebooks
- "Create notebook 'Title'" - Create a new notebook

🔍 Research:
- "Research 'AI trends 2026'" - Start research and create notebook
- "Search for 'quantum computing'" - Same as research

🎙️ Content Generation:
- "Generate podcast for notebook <id>" - Create audio podcast
- "Create video for notebook <id>" - Create video overview
- "Generate report for notebook <id>" - Create report

📊 Status:
- "Check status of notebook <id>" - Check generation status
- "Query notebook <id> 'question'" - Ask questions about notebook

🔐 Authentication:
- "Check auth" - Verify authentication status

Examples:
- "List my notebooks"
- "Create notebook 'AI Research 2026'"
- "Research 'artificial intelligence trends'"
- "Generate podcast for notebook abc123-def456-..."
`;
  }
}

// Export singleton instance
export const notebooklmAgent = new NotebookLMAgent();
