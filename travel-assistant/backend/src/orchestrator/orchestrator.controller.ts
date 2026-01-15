import { Controller, Post, Body, Param, ParseUUIDPipe, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { OrchestratorService, ChatResponse } from './orchestrator.service';
import { SendMessageDto } from '../conversations/dto/create-conversation.dto';

@ApiTags('chat')
@Controller('api/chat')
export class OrchestratorController {
  constructor(private readonly orchestratorService: OrchestratorService) {}

  @Post('start')
  @ApiOperation({ summary: 'Start a new conversation' })
  @ApiResponse({ status: 201, description: 'New conversation started' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        userId: { type: 'string', description: 'Optional user ID' },
      },
    },
  })
  async startConversation(
    @Body('userId') userId?: string,
  ): Promise<{ conversationId: string }> {
    const conversationId = await this.orchestratorService.startNewConversation(userId);
    return { conversationId };
  }

  @Post(':conversationId/message')
  @ApiOperation({ summary: 'Send a message and get AI response' })
  @ApiResponse({ status: 200, description: 'AI response', type: Object })
  async sendMessage(
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
    @Body() sendMessageDto: SendMessageDto,
  ): Promise<ChatResponse> {
    return this.orchestratorService.chat(
      conversationId,
      sendMessageDto.message,
      sendMessageDto.context,
    );
  }
}
