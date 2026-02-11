import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatOpenAI } from '@langchain/openai';
import { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { LLMProvider } from '../agents/entities/agent.entity';

interface LLMConfig {
  provider: LLMProvider;
  model: string;
  temperature: number;
  maxTokens: number;
}

@Injectable()
export class LLMFactory {
  constructor(private configService: ConfigService) {}

  createLLM(config: LLMConfig): BaseChatModel {
    switch (config.provider) {
      case LLMProvider.OPENAI:
        return this.createOpenAI(config);
      case LLMProvider.ANTHROPIC:
        return this.createAnthropic(config);
      case LLMProvider.GOOGLE:
        return this.createGoogle(config);
      case LLMProvider.OLLAMA:
        return this.createOllama(config);
      default:
        return this.createOpenAI(config);
    }
  }

  private createOpenAI(config: LLMConfig): BaseChatModel {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    
    return new ChatOpenAI({
      openAIApiKey: apiKey,
      modelName: config.model || 'gpt-4o-mini',
      temperature: config.temperature ?? 0.7,
      maxTokens: config.maxTokens ?? 4096,
    });
  }

  private createAnthropic(config: LLMConfig): BaseChatModel {
    // For now, fall back to OpenAI as Anthropic requires additional setup
    // In production, you would use @langchain/anthropic
    console.warn('Anthropic provider requested, falling back to OpenAI');
    return this.createOpenAI({
      ...config,
      provider: LLMProvider.OPENAI,
      model: 'gpt-4o-mini',
    });
  }

  private createGoogle(config: LLMConfig): BaseChatModel {
    // For now, fall back to OpenAI as Google requires additional setup
    // In production, you would use @langchain/google-genai
    console.warn('Google provider requested, falling back to OpenAI');
    return this.createOpenAI({
      ...config,
      provider: LLMProvider.OPENAI,
      model: 'gpt-4o-mini',
    });
  }

  private createOllama(config: LLMConfig): BaseChatModel {
    // For now, fall back to OpenAI as Ollama requires local setup
    // In production, you would use @langchain/community/chat_models/ollama
    console.warn('Ollama provider requested, falling back to OpenAI');
    return this.createOpenAI({
      ...config,
      provider: LLMProvider.OPENAI,
      model: 'gpt-4o-mini',
    });
  }
}
