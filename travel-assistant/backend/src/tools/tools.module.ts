import { Module } from '@nestjs/common';
import { ToolsFactory } from './tools.factory';
import { ToolsController } from './tools.controller';

@Module({
  providers: [ToolsFactory],
  controllers: [ToolsController],
  exports: [ToolsFactory],
})
export class ToolsModule {}
