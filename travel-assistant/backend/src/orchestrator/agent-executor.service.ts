import { Injectable } from '@nestjs/common';
import { AgentExecutor, createOpenAIToolsAgent } from 'langchain/agents';
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
import { AIMessage, HumanMessage, SystemMessage } from '@langchain/core/messages';
import { Agent } from '../agents/entities/agent.entity';
import { Message, MessageRole } from '../conversations/entities/message.entity';
import { LLMFactory } from './llm.factory';
import { ToolsFactory } from '../tools/tools.factory';

export interface AgentResponse {
  content: string;
  agentId: string;
  agentName: string;
  toolCalls?: Array<{ tool: string; input: any; output: any }>;
}

@Injectable()
export class AgentExecutorService {
  constructor(
    private llmFactory: LLMFactory,
    private toolsFactory: ToolsFactory,
  ) {}

  async executeAgent(
    agent: Agent,
    userMessage: string,
    conversationHistory: Message[],
    context?: Record<string, any>,
  ): Promise<AgentResponse> {
    // Create LLM based on agent configuration
    const llm = this.llmFactory.createLLM({
      provider: agent.llmProvider,
      model: agent.llmModel,
      temperature: agent.temperature,
      maxTokens: agent.maxTokens,
    });

    // Get tools for this agent
    const tools = this.toolsFactory.getToolsForAgent(agent.tools || []);

    // Build conversation history
    const chatHistory = this.buildChatHistory(conversationHistory);

    // Create the prompt template
    const prompt = ChatPromptTemplate.fromMessages([
      ['system', agent.systemPrompt],
      new MessagesPlaceholder('chat_history'),
      ['human', '{input}'],
      new MessagesPlaceholder('agent_scratchpad'),
    ]);

    // Create and execute the agent
    if (tools.length > 0) {
      const agentInstance = await createOpenAIToolsAgent({
        llm,
        tools,
        prompt,
      });

      const executor = new AgentExecutor({
        agent: agentInstance,
        tools,
        verbose: process.env.NODE_ENV === 'development',
        returnIntermediateSteps: true,
      });

      const result = await executor.invoke({
        input: userMessage,
        chat_history: chatHistory,
      });

      // Extract tool calls from intermediate steps
      const toolCalls = result.intermediateSteps?.map((step: any) => ({
        tool: step.action.tool,
        input: step.action.toolInput,
        output: step.observation,
      }));

      return {
        content: result.output,
        agentId: agent.id,
        agentName: agent.name,
        toolCalls,
      };
    } else {
      // No tools - just use the LLM directly
      const messages = [
        new SystemMessage(agent.systemPrompt),
        ...chatHistory,
        new HumanMessage(userMessage),
      ];

      const response = await llm.invoke(messages);

      return {
        content: typeof response.content === 'string' ? response.content : JSON.stringify(response.content),
        agentId: agent.id,
        agentName: agent.name,
      };
    }
  }

  private buildChatHistory(messages: Message[]): (HumanMessage | AIMessage)[] {
    return messages.map((msg) => {
      if (msg.role === MessageRole.USER) {
        return new HumanMessage(msg.content);
      } else {
        return new AIMessage(msg.content);
      }
    });
  }
}
