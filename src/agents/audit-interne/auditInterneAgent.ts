import { StateGraph, END, START } from '@langchain/langgraph';
import { BaseMessage, HumanMessage, AIMessage } from '@langchain/core/messages';
import { z } from 'zod';

const TableauEnteteSchema = z.object({
  'Etape de mission': z.string(),
  'Norme': z.string(),
  'Méthode': z.string(),
  'Reference': z.string(),
});

const TableauProcessusItemSchema = z.object({
  no: z.number(),
  'tâches clés': z.string(),
  'Point de controle': z.string().optional(),
  'Risque': z.string().optional(),
  'contrôle audit': z.string().optional(),
  'objectif de controle': z.string().optional(),
  'assertion': z.string().optional(),
  'anomalie courantes': z.string().optional(),
  'Document': z.string().optional(),
});

const AuditResponseSchema = z.object({
  'Etape mission - Programme': z.array(
    z.union([
      z.object({ 'table 1': TableauEnteteSchema }),
      z.object({ 'table 2': z.array(TableauProcessusItemSchema) }),
    ])
  ),
});

export type AuditResponse = z.infer<typeof AuditResponseSchema>;

interface AuditState {
  messages: BaseMessage[];
  userMessage: string;
  processus: string;
  command: string;
  modele?: string[];
  extension?: string[];
  directive?: string;
  nbLignes?: number;
  rawResponse?: string;
  validatedResponse?: AuditResponse;
  retryCount: number;
  errors: string[];
}

export class AuditInterneAgent {
  private graph: any;
  private apiKeys: string[];
  private currentKeyIndex: number = 0;
  private requestCounts: Map<string, { count: number; resetTime: number }> = new Map();
  private maxRetries: number = 3;
  private model: string = 'gemini-2.5-flash';

  constructor() {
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

  setModel(model: string): void {
    const validModels = ['gemini-2.5-flash', 'gemini-2.0-flash-exp', 'gemini-1.5-flash', 'gemini-1.5-pro'];
    if (validModels.includes(model)) {
      this.model = model;
      console.log('Modele change pour: ' + model);
    } else {
      console.warn('Modele non valide: ' + model + '. Utilisation de: ' + this.model);
    }
  }

  private getNextApiKey(): string {
    const now = Date.now();
    for (let i = 0; i < this.apiKeys.length; i++) {
      const keyIndex = (this.currentKeyIndex + i) % this.apiKeys.length;
      const key = this.apiKeys[keyIndex];
      const usage = this.requestCounts.get(key);
      if (!usage || now > usage.resetTime) {
        this.requestCounts.set(key, { count: 1, resetTime: now + 60000 });
        this.currentKeyIndex = (keyIndex + 1) % this.apiKeys.length;
        return key;
      }
      if (usage.count < 5) {
        usage.count++;
        this.currentKeyIndex = (keyIndex + 1) % this.apiKeys.length;
        return key;
      }
    }
    throw new Error('Toutes les cles API ont atteint leur limite.');
  }

  private buildGraph() {
    const workflow = new StateGraph<AuditState>({
      channels: {
        messages: { value: (left: BaseMessage[], right: BaseMessage[]) => left.concat(right), default: (): BaseMessage[] => [] },
        userMessage: { value: (left: string, right: string) => right || left, default: (): string => '' },
        processus: { value: (left: string, right: string) => right || left, default: (): string => '' },
        command: { value: (left: string, right: string) => right || left, default: (): string => '' },
        modele: { value: (left?: string[], right?: string[]) => right || left, default: (): string[] | undefined => undefined },
        extension: { value: (left?: string[], right?: string[]) => right || left, default: (): string[] | undefined => undefined },
        directive: { value: (left?: string, right?: string) => right || left, default: (): string | undefined => undefined },
        nbLignes: { value: (left?: number, right?: number) => right || left, default: (): number => 10 },
        rawResponse: { value: (left?: string, right?: string) => right || left, default: (): string | undefined => undefined },
        validatedResponse: { value: (left?: AuditResponse, right?: AuditResponse) => right || left, default: (): AuditResponse | undefined => undefined },
        retryCount: { value: (left: number, right: number) => right, default: (): number => 0 },
        errors: { value: (left: string[], right: string[]) => left.concat(right), default: (): string[] => [] },
      },
    });
    workflow.addNode('parse_input', this.parseUserInput.bind(this));
    workflow.addNode('execute_prompt', this.executePrompt.bind(this));
    workflow.addNode('validate_json', this.validateJson.bind(this));
    workflow.addNode('retry_prompt', this.retryPrompt.bind(this));
    workflow.addNode('finalize', this.finalizeResponse.bind(this));
    workflow.addEdge(START as any, 'parse_input' as any);
    workflow.addEdge('parse_input' as any, 'execute_prompt' as any);
    workflow.addConditionalEdges('execute_prompt' as any, this.shouldRetry.bind(this), { validate: 'validate_json' as any, retry: 'retry_prompt' as any, error: 'finalize' as any });
    workflow.addConditionalEdges('validate_json' as any, this.checkValidation.bind(this), { success: 'finalize' as any, retry: 'retry_prompt' as any });
    workflow.addEdge('retry_prompt' as any, 'execute_prompt' as any);
    workflow.addEdge('finalize' as any, END);
    return workflow.compile();
  }

  private async parseUserInput(state: AuditState): Promise<Partial<AuditState>> {
    const input = state.userMessage;
    const commandMatch = input.match(/\[Command\]\s*=\s*(.+?)(?:\n|$)/i);
    const processusMatch = input.match(/\[Processus\]\s*=\s*(.+?)(?:\n|$)/i);
    const modeleMatch = input.match(/\[Modele\]\s*:\s*(.+?)(?:\n|$)/i);
    const extensionMatch = input.match(/\[Extension\]\s*=\s*(.+?)(?:\n|$)/i);
    const directiveMatch = input.match(/\[Directive\]\s*=\s*(.+?)(?:\n|$)/i);
    const nbLignesMatch = input.match(/\[Nb de lignes\]\s*=\s*(\d+)/i);
    return {
      command: commandMatch ? commandMatch[1].trim() : 'Programme de travail',
      processus: processusMatch ? processusMatch[1].trim() : '',
      modele: modeleMatch ? modeleMatch[1].split(',').map(s => s.trim()) : undefined,
      extension: extensionMatch ? extensionMatch[1].split(',').map(s => s.trim()) : undefined,
      directive: directiveMatch ? directiveMatch[1].trim() : undefined,
      nbLignes: nbLignesMatch ? parseInt(nbLignesMatch[1]) : 10,
    };
  }

  private async executePrompt(state: AuditState): Promise<Partial<AuditState>> {
    try {
      const apiKey = this.getNextApiKey();
      const prompt = this.buildAuditPrompt(state);
      console.log('Tentative ' + (state.retryCount + 1) + '/' + this.maxRetries);
      console.log('Utilisation de la cle API #' + (this.currentKeyIndex + 1));
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + this.model + ':generateContent?key=' + apiKey, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          contents: [{ parts: [{ text: prompt }] }], 
          generationConfig: { 
            temperature: 0.3,
            maxOutputTokens: 8192,
            responseMimeType: 'application/json'
          } 
        })
      });
      if (!response.ok) throw new Error('API Error: ' + response.statusText);
      const data: any = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return { rawResponse: text, messages: [new AIMessage(text)] };
    } catch (error: any) {
      console.error('Erreur lors de l execution du prompt:', error.message);
      return { errors: ['Erreur API: ' + error.message] };
    }
  }

  private buildAuditPrompt(state: AuditState): string {
    const colonnes = ['no', 'tâches clés', ...(state.modele || ['Point de controle', 'Risque', 'contrôle audit']), ...(state.extension || []), 'Document'];
    const colDefs = colonnes.slice(2).map(col => '\"' + col + '\": \"...\"').join(',\n          ');
    return 'Tu es expert en audit interne. Genere UNIQUEMENT un JSON valide.\n\nTache: Elaborer un ' + state.command + ' pour: ' + state.processus + '\n\nStructure JSON EXACTE a respecter:\n{\n  \"Etape mission - Programme\": [\n    {\n      \"table 1\": {\n        \"Etape de mission\": \"' + state.command + '\",\n        \"Norme\": \"13.6 Programme de travail\",\n        \"Méthode\": \"Méthode des contrôles clés par les risques\",\n        \"Reference\": \"Programme-001\"\n      }\n    },\n    {\n      \"table 2\": [\n        {\n          \"no\": 1,\n          \"tâches clés\": \"description de la tache\",\n          ' + colDefs + '\n        }\n      ]\n    }\n  ]\n}\n\nCONTRAINTES STRICTES:\n- Generer EXACTEMENT ' + state.nbLignes + ' elements dans table 2\n- ' + (state.directive || 'Cibler les operations principales') + '\n- Utiliser les colonnes: ' + colonnes.join(', ') + '\n- IMPORTANT: Assure-toi que chaque element de table 2 se termine par une virgule SAUF le dernier\n- Retourne SEULEMENT le JSON, sans texte avant ou apres';
  }

  private async validateJson(state: AuditState): Promise<Partial<AuditState>> {
    if (!state.rawResponse) return { errors: ['Aucune reponse a valider'] };
    try {
      let jsonText = state.rawResponse.trim();
      if (jsonText.startsWith('`json')) jsonText = jsonText.replace(/`json\s*/g, '').replace(/`\s*$/g, '');
      if (jsonText.startsWith('`')) jsonText = jsonText.replace(/`\s*/g, '').replace(/`\s*$/g, '');
      const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('Aucun JSON trouve dans la reponse');
      const cleanJson = jsonMatch[0];
      const parsed = JSON.parse(cleanJson);
      const validated = AuditResponseSchema.parse(parsed);
      console.log('JSON valide avec succes!');
      return { validatedResponse: validated };
    } catch (error: any) {
      console.error('Erreur de validation:', error.message);
      if (state.rawResponse && state.rawResponse.length > 200) {
        console.error('Extrait de la reponse:', state.rawResponse.substring(0, 200) + '...');
      }
      return { errors: ['Validation echouee: ' + error.message] };
    }
  }

  private shouldRetry(state: AuditState): string {
    if (state.errors.length > 0 && state.retryCount < this.maxRetries) return 'retry';
    if (state.errors.length > 0) return 'error';
    return 'validate';
  }

  private checkValidation(state: AuditState): string {
    if (state.validatedResponse) return 'success';
    if (state.retryCount < this.maxRetries) return 'retry';
    return 'success';
  }

  private async retryPrompt(state: AuditState): Promise<Partial<AuditState>> {
    console.log('Nouvelle tentative (' + (state.retryCount + 1) + '/' + this.maxRetries + ')');
    console.log('Raison: ' + state.errors[state.errors.length - 1]);
    await new Promise(resolve => setTimeout(resolve, 2000));
    return { retryCount: state.retryCount + 1, rawResponse: undefined };
  }

  private async finalizeResponse(state: AuditState): Promise<Partial<AuditState>> {
    if (state.validatedResponse) {
      console.log('Reponse finale validee et prete!');
    } else {
      console.log('Reponse finale sans validation complete');
    }
    return {};
  }

  async execute(userMessage: string): Promise<AuditResponse | null> {
    const initialState: AuditState = {
      messages: [new HumanMessage(userMessage)],
      userMessage,
      processus: '',
      command: '',
      retryCount: 0,
      errors: [],
    };
    console.log('Demarrage de l agent Audit Interne LangGraph');
    console.log('='.repeat(60));
    const result = await this.graph.invoke(initialState);
    return result.validatedResponse || null;
  }
}

export default AuditInterneAgent;
module.exports = { AuditInterneAgent, default: AuditInterneAgent };
