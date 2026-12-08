import { AIProviderType } from './ai';

export enum KnowledgeRetrievalStrategyType {
  KEYWORD = 'KEYWORD',
  TF_IDF = 'TF_IDF',
}

export enum ContextCompressionStrategyType {
  HEURISTIC = 'HEURISTIC',
  PASS_THROUGH = 'PASS_THROUGH',
  LLM_LINGUA = 'LLM_LINGUA',
}

export enum OpenRouterRoute {
  FALLBACK = 'fallback',
  AUTO = 'auto',
}

export interface ProviderModelConfig {
  model: string;
  fallbackModels?: string[];
  temperature: number;
  maxTokens?: number;
  maxOutputTokens?: number;
  topP?: number;
  topK?: number;
  route?: OpenRouterRoute | string;
}

export interface AIConfigDto {
  activeProvider: AIProviderType;
  providerOrder?: AIProviderType[];
  retrievalStrategy: KnowledgeRetrievalStrategyType;
  compressionStrategy: ContextCompressionStrategyType;
  groq: ProviderModelConfig;
  gemini: ProviderModelConfig;
  openrouter: ProviderModelConfig;
  heuristic: { model: string };
  // Credential presence flags (computed on server from env, never exposes raw keys)
  hasGroqKey?: boolean;
  hasGeminiKey?: boolean;
  hasOpenRouterKey?: boolean;
}

export interface UpdateAiConfigInput {
  activeProvider?: AIProviderType;
  providerOrder?: AIProviderType[];
  retrievalStrategy?: KnowledgeRetrievalStrategyType;
  compressionStrategy?: ContextCompressionStrategyType;
  groq?: Partial<ProviderModelConfig>;
  gemini?: Partial<ProviderModelConfig>;
  openrouter?: Partial<ProviderModelConfig>;
  heuristic?: { model: string };
}

export interface TestModelRequestDto {
  provider: AIProviderType;
  model: string;
  prompt: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  topK?: number;
}

export interface TestModelResponseDto {
  success: boolean;
  provider: string;
  model: string;
  latencyMs: number;
  output?: string;
  error?: string;
}

export interface AvailableModelsResponseDto {
  provider: AIProviderType;
  models: string[];
}
