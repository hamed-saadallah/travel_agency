import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsArray,
  ValidateNested,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AgentType, LLMProvider } from '../entities/agent.entity';

export class CreateAgentToolDto {
  @ApiProperty({ description: 'Tool name' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Tool description' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Tool type identifier' })
  @IsString()
  toolType: string;

  @ApiPropertyOptional({ description: 'Tool parameters schema' })
  @IsOptional()
  parameters?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Tool configuration' })
  @IsOptional()
  configuration?: Record<string, any>;
}

export class CreateAgentDto {
  @ApiProperty({ description: 'Agent name', example: 'Flight Booking Agent' })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Agent description',
    example: 'Handles flight search and booking requests',
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'System prompt for the agent',
    example: 'You are a helpful flight booking assistant...',
  })
  @IsString()
  systemPrompt: string;

  @ApiPropertyOptional({
    enum: AgentType,
    default: AgentType.SPECIALIST,
    description: 'Agent type',
  })
  @IsOptional()
  @IsEnum(AgentType)
  type?: AgentType;

  @ApiPropertyOptional({
    enum: LLMProvider,
    default: LLMProvider.OPENAI,
    description: 'LLM provider',
  })
  @IsOptional()
  @IsEnum(LLMProvider)
  llmProvider?: LLMProvider;

  @ApiPropertyOptional({
    default: 'gpt-4o-mini',
    description: 'LLM model name',
  })
  @IsOptional()
  @IsString()
  llmModel?: string;

  @ApiPropertyOptional({
    default: 0.7,
    description: 'Temperature for LLM responses',
    minimum: 0,
    maximum: 2,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2)
  temperature?: number;

  @ApiPropertyOptional({
    default: 4096,
    description: 'Maximum tokens for LLM responses',
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxTokens?: number;

  @ApiPropertyOptional({ default: true, description: 'Whether agent is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    default: 0,
    description: 'Agent priority for orchestration',
  })
  @IsOptional()
  @IsNumber()
  priority?: number;

  @ApiPropertyOptional({ description: 'Additional metadata' })
  @IsOptional()
  metadata?: Record<string, any>;

  @ApiPropertyOptional({
    type: [CreateAgentToolDto],
    description: 'Tools assigned to this agent',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAgentToolDto)
  tools?: CreateAgentToolDto[];
}
