import { Injectable } from '@nestjs/common';
import { DynamicStructuredTool } from '@langchain/core/tools';
import { AgentTool } from '../agents/entities/agent-tool.entity';
import { getAllTravelTools } from './travel-tools';

@Injectable()
export class ToolsFactory {
  private availableTools: Map<string, DynamicStructuredTool>;

  constructor() {
    // Initialize with built-in travel tools
    this.availableTools = new Map();
    const travelTools = getAllTravelTools();
    
    Object.entries(travelTools).forEach(([name, tool]) => {
      this.availableTools.set(name, tool);
    });
  }

  getToolByType(toolType: string): DynamicStructuredTool | undefined {
    return this.availableTools.get(toolType);
  }

  getToolsForAgent(agentTools: AgentTool[]): DynamicStructuredTool[] {
    const tools: DynamicStructuredTool[] = [];

    for (const agentTool of agentTools) {
      if (!agentTool.isActive) continue;

      const tool = this.getToolByType(agentTool.toolType);
      if (tool) {
        tools.push(tool);
      }
    }

    return tools;
  }

  getAllAvailableToolTypes(): string[] {
    return Array.from(this.availableTools.keys());
  }

  getToolDescriptions(): Array<{ name: string; description: string }> {
    const descriptions: Array<{ name: string; description: string }> = [];
    
    this.availableTools.forEach((tool, name) => {
      descriptions.push({
        name,
        description: tool.description,
      });
    });

    return descriptions;
  }

  registerTool(name: string, tool: DynamicStructuredTool): void {
    this.availableTools.set(name, tool);
  }

  unregisterTool(name: string): boolean {
    return this.availableTools.delete(name);
  }
}
