export type AIProviderType = 'gemini' | 'groq' | 'openrouter' | 'openai' | 'heuristic';

export interface AICompletionOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
  jsonMode?: boolean;
  topP?: number;
  topK?: number;
}

export interface IAIProvider {
  readonly providerId: AIProviderType;
  complete(prompt: string, options?: AICompletionOptions): Promise<string>;
}

export interface IntraProviderExecutionResult {
  content: string;
  modelUsed: string;
  fallbackChain: string[];
}

export interface AIOrchestrationResult {
  content: string;
  providerUsed: AIProviderType;
  modelUsed: string;
  fallbackChain: string[];
  failoverOccurred: boolean;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AIChatRequest {
  message: string;
  history?: ChatMessage[];
  sessionId?: string;
}

export interface AIChatResponse {
  success: boolean;
  reply: string;
  meta: {
    providerUsed: AIProviderType;
    modelUsed: string;
    fallbackChain: string[];
    failoverOccurred: boolean;
  };
  promptLead?: boolean;
}
