import { Injectable, Logger } from '@nestjs/common';
import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import { AgentsService } from '../agents/agents.service';
import { ConversationsService } from '../conversations/conversations.service';
import { AgentExecutorService, AgentResponse } from './agent-executor.service';
import { LLMFactory } from './llm.factory';
import { Agent, AgentType, LLMProvider } from '../agents/entities/agent.entity';
import { MessageRole } from '../conversations/entities/message.entity';
import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage, AIMessage } from '@langchain/core/messages';

export interface ChatResponse {
  conversationId: string;
  response: string;
  agentName: string;
  agentId: string;
  toolCalls?: Array<{ tool: string; input: any; output: any }>;
  delegations?: Array<{ agentName: string; response: string }>;
}

@Injectable()
export class OrchestratorService {
  private readonly logger = new Logger(OrchestratorService.name);

  constructor(
    private agentsService: AgentsService,
    private conversationsService: ConversationsService,
    private agentExecutorService: AgentExecutorService,
    private llmFactory: LLMFactory,
  ) {}

  async chat(
    conversationId: string,
    userMessage: string,
    context?: Record<string, any>,
  ): Promise<ChatResponse> {
    this.logger.log(`Processing message for conversation ${conversationId}`);

    // Store the user message
    await this.conversationsService.addMessage(
      conversationId,
      MessageRole.USER,
      userMessage,
    );

    // Get conversation history
    const conversation = await this.conversationsService.findWithMessages(conversationId);
    const messages = conversation.messages.slice(0, -1); // Exclude the just-added message

    // Get the orchestrator agent
    let orchestrator = await this.agentsService.findOrchestrator();

    // If no orchestrator, create a default one
    if (!orchestrator) {
      orchestrator = await this.createDefaultOrchestrator();
    }

    // Get all specialist agents for routing
    const specialists = await this.agentsService.findSpecialists();

    // Execute orchestration
    const response = await this.executeOrchestration(
      orchestrator,
      specialists,
      userMessage,
      messages,
      context,
    );

    // Store the assistant response
    await this.conversationsService.addMessage(
      conversationId,
      MessageRole.ASSISTANT,
      response.content,
      {
        agentId: response.agentId,
        agentName: response.agentName,
        toolCalls: response.toolCalls,
      },
    );

    // Update conversation title if it's the first message
    if (messages.length === 0) {
      const title = await this.generateConversationTitle(userMessage);
      await this.conversationsService.updateTitle(conversationId, title);
    }

    return {
      conversationId,
      response: response.content,
      agentName: response.agentName,
      agentId: response.agentId,
      toolCalls: response.toolCalls,
    };
  }

  private async executeOrchestration(
    orchestrator: Agent,
    specialists: Agent[],
    userMessage: string,
    conversationHistory: any[],
    context?: Record<string, any>,
  ): Promise<AgentResponse> {
    // If there are no specialists, just use the orchestrator directly
    if (specialists.length === 0) {
      return this.agentExecutorService.executeAgent(
        orchestrator,
        userMessage,
        conversationHistory,
        context,
      );
    }

    // Create delegation tools for each specialist
    const delegationTools = this.createDelegationTools(specialists, conversationHistory, context);

    // Create LLM for orchestrator
    const llm = this.llmFactory.createLLM({
      provider: orchestrator.llmProvider,
      model: orchestrator.llmModel,
      temperature: orchestrator.temperature,
      maxTokens: orchestrator.maxTokens,
    }) as ChatOpenAI;

    // Bind tools to the LLM
    const llmWithTools = llm.bindTools(delegationTools);

    // Build the orchestrator prompt
    const specialistDescriptions = specialists
      .map((s) => `- ${s.name}: ${s.description}`)
      .join('\n');

    const systemPrompt = `${orchestrator.systemPrompt}

You have access to the following specialist agents that can help with specific tasks:
${specialistDescriptions}

When a user's request falls within a specialist's domain, delegate to that specialist using the appropriate tool.
If the request is general or you can handle it directly, respond yourself.
Always aim to provide the most helpful and accurate response.`;

    // Build conversation history
    const chatHistory = conversationHistory.map((msg) =>
      msg.role === MessageRole.USER
        ? new HumanMessage(msg.content)
        : new AIMessage(msg.content),
    );

    // Execute with tool calling
    const messages = [
      new SystemMessage(systemPrompt),
      ...chatHistory,
      new HumanMessage(userMessage),
    ];

    const response = await llmWithTools.invoke(messages);

    // Check if there are tool calls (delegation to specialists)
    if (response.tool_calls && response.tool_calls.length > 0) {
      const toolResults: Array<{ tool: string; input: any; output: any }> = [];
      let finalResponse = '';

      for (const toolCall of response.tool_calls) {
        const tool = delegationTools.find((t) => t.name === toolCall.name);
        if (tool) {
          const result = await tool.invoke(toolCall.args);
          toolResults.push({
            tool: toolCall.name,
            input: toolCall.args,
            output: result,
          });
          finalResponse += result + '\n\n';
        }
      }

      return {
        content: finalResponse.trim(),
        agentId: orchestrator.id,
        agentName: 'Travel Assistant',
        toolCalls: toolResults,
      };
    }

    // No delegation - return orchestrator's direct response
    return {
      content: typeof response.content === 'string' ? response.content : JSON.stringify(response.content),
      agentId: orchestrator.id,
      agentName: orchestrator.name,
    };
  }

  private createDelegationTools(
    specialists: Agent[],
    conversationHistory: any[],
    context?: Record<string, any>,
  ): DynamicStructuredTool[] {
    return specialists.map((specialist) =>
      new DynamicStructuredTool({
        name: `delegate_to_${specialist.name.toLowerCase().replace(/\s+/g, '_')}`,
        description: `Delegate to ${specialist.name}: ${specialist.description}`,
        schema: z.object({
          task: z.string().describe('The specific task or question to delegate to this specialist'),
        }),
        func: async ({ task }) => {
          const response = await this.agentExecutorService.executeAgent(
            specialist,
            task,
            conversationHistory,
            context,
          );
          return response.content;
        },
      }),
    );
  }

  private async createDefaultOrchestrator(): Promise<Agent> {
    return this.agentsService.create({
      name: 'Travel Orchestrator',
      description: 'Central orchestrator that routes requests to appropriate specialist agents',
      systemPrompt: `You are a helpful travel assistant orchestrator. Your role is to:
1. Understand user travel needs and requests
2. Route complex or specialized requests to the appropriate specialist agents
3. Provide general travel advice and information directly when appropriate
4. Synthesize responses from multiple specialists when needed
5. Ensure a seamless and helpful user experience

Always be friendly, professional, and focused on helping users plan their perfect trips.`,
      type: AgentType.ORCHESTRATOR,
      llmProvider: LLMProvider.OPENAI,
      llmModel: 'gpt-4o-mini',
      temperature: 0.7,
      maxTokens: 4096,
      isActive: true,
      priority: 100,
    });
  }

  private async generateConversationTitle(firstMessage: string): Promise<string> {
    const llm = this.llmFactory.createLLM({
      provider: LLMProvider.OPENAI,
      model: 'gpt-4o-mini',
      temperature: 0.5,
      maxTokens: 50,
    });

    const response = await llm.invoke([
      new SystemMessage('Generate a short, descriptive title (max 5 words) for a conversation that starts with the following message. Return only the title, no quotes or punctuation.'),
      new HumanMessage(firstMessage),
    ]);

    const title = typeof response.content === 'string' ? response.content : 'New Conversation';
    return title.trim().slice(0, 50);
  }

  async startNewConversation(userId?: string): Promise<string> {
    const conversation = await this.conversationsService.create({
      title: 'New Conversation',
      userId,
    });
    return conversation.id;
  }
}
