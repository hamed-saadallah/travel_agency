import { Module } from '@nestjs/common';
import { OrchestratorService } from './orchestrator.service';
import { OrchestratorController } from './orchestrator.controller';
import { AgentExecutorService } from './agent-executor.service';
import { LLMFactory } from './llm.factory';
import { AgentsModule } from '../agents/agents.module';
import { ConversationsModule } from '../conversations/conversations.module';
import { ToolsModule } from '../tools/tools.module';

@Module({
  imports: [AgentsModule, ConversationsModule, ToolsModule],
  controllers: [OrchestratorController],
  providers: [OrchestratorService, AgentExecutorService, LLMFactory],
  exports: [OrchestratorService],
})
export class OrchestratorModule {}
