import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ConversationsService } from './conversations.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { Conversation } from './entities/conversation.entity';
import { Message } from './entities/message.entity';

@ApiTags('conversations')
@Controller('api/conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new conversation' })
  @ApiResponse({ status: 201, description: 'Conversation created', type: Conversation })
  create(@Body() createConversationDto: CreateConversationDto): Promise<Conversation> {
    return this.conversationsService.create(createConversationDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all conversations' })
  @ApiQuery({ name: 'userId', required: false })
  @ApiResponse({ status: 200, description: 'List of conversations', type: [Conversation] })
  findAll(@Query('userId') userId?: string): Promise<Conversation[]> {
    return this.conversationsService.findAll(userId);
  }

  @Get('recent')
  @ApiOperation({ summary: 'Get recent conversations' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Recent conversations', type: [Conversation] })
  getRecent(@Query('limit') limit?: number): Promise<Conversation[]> {
    return this.conversationsService.getRecentConversations(limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a conversation by ID' })
  @ApiResponse({ status: 200, description: 'Conversation details', type: Conversation })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Conversation> {
    return this.conversationsService.findWithMessages(id);
  }

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get messages for a conversation' })
  @ApiResponse({ status: 200, description: 'List of messages', type: [Message] })
  getMessages(@Param('id', ParseUUIDPipe) id: string): Promise<Message[]> {
    return this.conversationsService.getMessages(id);
  }

  @Patch(':id/title')
  @ApiOperation({ summary: 'Update conversation title' })
  @ApiResponse({ status: 200, description: 'Conversation updated', type: Conversation })
  updateTitle(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('title') title: string,
  ): Promise<Conversation> {
    return this.conversationsService.updateTitle(id, title);
  }

  @Patch(':id/archive')
  @ApiOperation({ summary: 'Archive a conversation' })
  @ApiResponse({ status: 200, description: 'Conversation archived', type: Conversation })
  archive(@Param('id', ParseUUIDPipe) id: string): Promise<Conversation> {
    return this.conversationsService.archive(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a conversation' })
  @ApiResponse({ status: 200, description: 'Conversation deleted' })
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.conversationsService.remove(id);
  }
}
