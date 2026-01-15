import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class CreateConversationDto {
  @ApiPropertyOptional({ description: 'Conversation title' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: 'User ID' })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiPropertyOptional({ description: 'Initial context' })
  @IsOptional()
  context?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Additional metadata' })
  @IsOptional()
  metadata?: Record<string, any>;
}

export class SendMessageDto {
  @ApiPropertyOptional({ description: 'Message content' })
  @IsString()
  message: string;

  @ApiPropertyOptional({ description: 'Additional context for this message' })
  @IsOptional()
  context?: Record<string, any>;
}
