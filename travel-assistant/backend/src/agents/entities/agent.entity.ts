import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { AgentTool } from './agent-tool.entity';

export enum AgentType {
  ORCHESTRATOR = 'orchestrator',
  SPECIALIST = 'specialist',
}

export enum LLMProvider {
  OPENAI = 'openai',
  ANTHROPIC = 'anthropic',
  GOOGLE = 'google',
  OLLAMA = 'ollama',
}

@Entity('agents')
export class Agent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text' })
  systemPrompt: string;

  @Column({
    type: 'enum',
    enum: AgentType,
    default: AgentType.SPECIALIST,
  })
  type: AgentType;

  @Column({
    type: 'enum',
    enum: LLMProvider,
    default: LLMProvider.OPENAI,
  })
  llmProvider: LLMProvider;

  @Column({ default: 'gpt-4o-mini' })
  llmModel: string;

  @Column({ type: 'float', default: 0.7 })
  temperature: number;

  @Column({ type: 'int', default: 4096 })
  maxTokens: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'int', default: 0 })
  priority: number;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @OneToMany(() => AgentTool, (agentTool) => agentTool.agent, {
    cascade: true,
    eager: true,
  })
  tools: AgentTool[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
