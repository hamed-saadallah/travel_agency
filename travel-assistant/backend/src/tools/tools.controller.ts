import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ToolsFactory } from './tools.factory';

@ApiTags('tools')
@Controller('api/tools')
export class ToolsController {
  constructor(private readonly toolsFactory: ToolsFactory) {}

  @Get()
  @ApiOperation({ summary: 'Get all available tool types' })
  @ApiResponse({ status: 200, description: 'List of available tools' })
  getAvailableTools() {
    return {
      tools: this.toolsFactory.getToolDescriptions(),
    };
  }

  @Get('types')
  @ApiOperation({ summary: 'Get all tool type identifiers' })
  @ApiResponse({ status: 200, description: 'List of tool type identifiers' })
  getToolTypes() {
    return {
      types: this.toolsFactory.getAllAvailableToolTypes(),
    };
  }
}
