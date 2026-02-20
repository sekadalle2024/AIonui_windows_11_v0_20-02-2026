#!/usr/bin/env node

/**
 * MCP Server for Audit Interne LangGraph Agent
 * Provides a tool to call the LangGraph API and return formatted tables
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const LANGGRAPH_API_URL = 'http://localhost:3456/api/audit/execute';

interface AuditExecuteParams {
  userMessage: string;
  model?: string;
}

interface AuditResponse {
  success: boolean;
  data?: Record<string, unknown>;
  error?: string;
  executionTime?: number;
  retryCount?: number;
}

/**
 * Convert JSON response to markdown tables
 */
function convertToMarkdownTables(data: Record<string, unknown>): string {
  const programme = data['Etape mission - Programme'];
  
  if (!programme || !Array.isArray(programme)) {
    return 'Erreur: Format de données invalide';
  }

  let markdown = '';

  // Table 1: Header (vertical format)
  const table1Item = programme.find((item: unknown) => {
    return typeof item === 'object' && item !== null && 'table 1' in item;
  });
  
  if (table1Item && typeof table1Item === 'object' && table1Item !== null && 'table 1' in table1Item) {
    const table1 = (table1Item as Record<string, Record<string, string>>)['table 1'];
    markdown += '| Etape de mission | Norme | Méthode | Reference |\n';
    markdown += '|---|---|---|---|\n';
    markdown += `| ${table1['Etape de mission'] || ''} | ${table1['Norme'] || ''} | ${table1['Méthode'] || ''} | ${table1['Reference'] || ''} |\n\n`;
  }

  // Table 2: Data rows (horizontal format)
  const table2Item = programme.find((item: unknown) => {
    return typeof item === 'object' && item !== null && 'table 2' in item;
  });
  
  if (table2Item && typeof table2Item === 'object' && table2Item !== null && 'table 2' in table2Item) {
    const table2Value = (table2Item as Record<string, unknown>)['table 2'];
    
    if (Array.isArray(table2Value) && table2Value.length > 0) {
      const table2 = table2Value as Record<string, unknown>[];
      
      // Get headers from first row
      const headers = Object.keys(table2[0]);
      
      // Header row
      markdown += '| ' + headers.join(' | ') + ' |\n';
      markdown += '|' + headers.map(() => '---').join('|') + '|\n';
      
      // Data rows
      table2.forEach((row: Record<string, unknown>) => {
        const values = headers.map(h => {
          const value = row[h];
          if (value === null || value === undefined) return '';
          return String(value).replace(/\|/g, '\\|'); // Escape pipes
        });
        markdown += '| ' + values.join(' | ') + ' |\n';
      });
    }
  }

  return markdown.trim();
}

/**
 * Call the LangGraph API
 */
async function callLangGraphAPI(params: AuditExecuteParams): Promise<string> {
  try {
    const response = await fetch(LANGGRAPH_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userMessage: params.userMessage,
        model: params.model || 'gemini-2.5-flash',
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json() as AuditResponse;

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Échec de l\'exécution de l\'agent');
    }

    // Convert JSON to markdown tables
    const markdown = convertToMarkdownTables(result.data);
    
    return markdown;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Erreur d'appel API: ${error.message}`);
    }
    throw new Error('Erreur inconnue lors de l\'appel API');
  }
}

/**
 * Create and configure the MCP server
 */
const server = new Server(
  {
    name: 'audit-interne-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * List available tools
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'execute_audit_program',
        description: 'Execute the Audit Interne LangGraph agent to generate structured audit work programs. Returns formatted markdown tables directly.',
        inputSchema: {
          type: 'object',
          properties: {
            userMessage: {
              type: 'string',
              description: 'Complete user message with all audit parameters in the format:\n[Command] = Programme de travail\n[Processus] = inventaire de caisse\n[Modele] : Point de controle, Risque, assertion\n[Extension] = objectif de controle\n[Directive] = Specific instructions\n[Nb de lignes] = 20',
            },
            model: {
              type: 'string',
              description: 'Gemini model to use (default: gemini-2.5-flash)',
              enum: ['gemini-2.5-flash', 'gemini-2.0-flash-exp', 'gemini-1.5-flash', 'gemini-1.5-pro'],
              default: 'gemini-2.5-flash',
            },
          },
          required: ['userMessage'],
        },
      },
    ],
  };
});

/**
 * Handle tool execution
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === 'execute_audit_program') {
    const args = request.params.arguments as Record<string, unknown>;
    
    if (!args.userMessage || typeof args.userMessage !== 'string') {
      throw new Error('userMessage is required and must be a string');
    }
    
    const params: AuditExecuteParams = {
      userMessage: args.userMessage,
      model: typeof args.model === 'string' ? args.model : undefined,
    };

    try {
      const markdown = await callLangGraphAPI(params);
      
      return {
        content: [
          {
            type: 'text',
            text: markdown,
          },
        ],
      };
    } catch (error) {
      if (error instanceof Error) {
        return {
          content: [
            {
              type: 'text',
              text: `❌ ${error.message}`,
            },
          ],
          isError: true,
        };
      }
      throw error;
    }
  }

  throw new Error(`Unknown tool: ${request.params.name}`);
});

/**
 * Start the server
 */
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Audit Interne MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
