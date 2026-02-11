import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation, ConversationStatus } from './entities/conversation.entity';
import { Message, MessageRole } from './entities/message.entity';
import { CreateConversationDto } from './dto/create-conversation.dto';

@Injectable()
export class ConversationsService {
  constructor(
    @InjectRepository(Conversation)
    private conversationRepository: Repository<Conversation>,
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
  ) {}

  async create(createConversationDto: CreateConversationDto): Promise<Conversation> {
    const conversation = this.conversationRepository.create({
      ...createConversationDto,
      title: createConversationDto.title || 'New Conversation',
    });
    return this.conversationRepository.save(conversation);
  }

  async findAll(userId?: string): Promise<Conversation[]> {
    const where = userId ? { userId } : {};
    return this.conversationRepository.find({
      where,
      order: { updatedAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Conversation> {
    const conversation = await this.conversationRepository.findOne({
      where: { id },
      relations: ['messages'],
      order: { messages: { createdAt: 'ASC' } },
    });

    if (!conversation) {
      throw new NotFoundException(`Conversation with ID "${id}" not found`);
    }

    return conversation;
  }

  async findWithMessages(id: string): Promise<Conversation> {
    const conversation = await this.conversationRepository.findOne({
      where: { id },
      relations: ['messages'],
    });

    if (!conversation) {
      throw new NotFoundException(`Conversation with ID "${id}" not found`);
    }

    // Sort messages by createdAt
    conversation.messages = conversation.messages.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );

    return conversation;
  }

  async addMessage(
    conversationId: string,
    role: MessageRole,
    content: string,
    metadata?: {
      agentId?: string;
      agentName?: string;
      toolCalls?: Record<string, any>[];
      toolResults?: Record<string, any>[];
      extra?: Record<string, any>;
    },
  ): Promise<Message> {
    await this.findOne(conversationId);

    const message = this.messageRepository.create({
      conversationId,
      role,
      content,
      agentId: metadata?.agentId,
      agentName: metadata?.agentName,
      toolCalls: metadata?.toolCalls,
      toolResults: metadata?.toolResults,
      metadata: metadata?.extra,
    });

    const savedMessage = await this.messageRepository.save(message);

    // Update conversation updatedAt
    await this.conversationRepository.update(conversationId, {
      updatedAt: new Date(),
    });

    return savedMessage;
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    await this.findOne(conversationId);

    return this.messageRepository.find({
      where: { conversationId },
      order: { createdAt: 'ASC' },
    });
  }

  async updateContext(
    conversationId: string,
    context: Record<string, any>,
  ): Promise<Conversation> {
    const conversation = await this.findOne(conversationId);
    conversation.context = { ...conversation.context, ...context };
    return this.conversationRepository.save(conversation);
  }

  async updateTitle(conversationId: string, title: string): Promise<Conversation> {
    const conversation = await this.findOne(conversationId);
    conversation.title = title;
    return this.conversationRepository.save(conversation);
  }

  async updateStatus(
    conversationId: string,
    status: ConversationStatus,
  ): Promise<Conversation> {
    const conversation = await this.findOne(conversationId);
    conversation.status = status;
    return this.conversationRepository.save(conversation);
  }

  async remove(id: string): Promise<void> {
    const conversation = await this.findOne(id);
    await this.conversationRepository.remove(conversation);
  }

  async archive(id: string): Promise<Conversation> {
    return this.updateStatus(id, ConversationStatus.ARCHIVED);
  }

  async getRecentConversations(limit: number = 10): Promise<Conversation[]> {
    return this.conversationRepository.find({
      where: { status: ConversationStatus.ACTIVE },
      order: { updatedAt: 'DESC' },
      take: limit,
    });
  }
}
