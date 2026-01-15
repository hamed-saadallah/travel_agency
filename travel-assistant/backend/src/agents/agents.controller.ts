import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AgentsService } from './agents.service';
import { CreateAgentDto, CreateAgentToolDto } from './dto/create-agent.dto';
import { UpdateAgentDto } from './dto/update-agent.dto';
import { Agent } from './entities/agent.entity';

@ApiTags('agents')
@Controller('api/agents')
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new agent' })
  @ApiResponse({ status: 201, description: 'Agent created successfully', type: Agent })
  create(@Body() createAgentDto: CreateAgentDto): Promise<Agent> {
    return this.agentsService.create(createAgentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all agents' })
  @ApiResponse({ status: 200, description: 'List of all agents', type: [Agent] })
  findAll(): Promise<Agent[]> {
    return this.agentsService.findAll();
  }

  @Get('active')
  @ApiOperation({ summary: 'Get all active agents' })
  @ApiResponse({ status: 200, description: 'List of active agents', type: [Agent] })
  findActive(): Promise<Agent[]> {
    return this.agentsService.findActive();
  }

  @Get('orchestrator')
  @ApiOperation({ summary: 'Get the orchestrator agent' })
  @ApiResponse({ status: 200, description: 'Orchestrator agent', type: Agent })
  findOrchestrator(): Promise<Agent | null> {
    return this.agentsService.findOrchestrator();
  }

  @Get('specialists')
  @ApiOperation({ summary: 'Get all specialist agents' })
  @ApiResponse({ status: 200, description: 'List of specialist agents', type: [Agent] })
  findSpecialists(): Promise<Agent[]> {
    return this.agentsService.findSpecialists();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an agent by ID' })
  @ApiResponse({ status: 200, description: 'Agent details', type: Agent })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Agent> {
    return this.agentsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an agent' })
  @ApiResponse({ status: 200, description: 'Agent updated successfully', type: Agent })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAgentDto: UpdateAgentDto,
  ): Promise<Agent> {
    return this.agentsService.update(id, updateAgentDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an agent' })
  @ApiResponse({ status: 200, description: 'Agent deleted successfully' })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.agentsService.remove(id);
  }

  @Post(':id/tools')
  @ApiOperation({ summary: 'Add a tool to an agent' })
  @ApiResponse({ status: 201, description: 'Tool added successfully' })
  addTool(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() toolDto: CreateAgentToolDto,
  ) {
    return this.agentsService.addTool(id, toolDto);
  }

  @Delete(':id/tools/:toolId')
  @ApiOperation({ summary: 'Remove a tool from an agent' })
  @ApiResponse({ status: 200, description: 'Tool removed successfully' })
  removeTool(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('toolId', ParseUUIDPipe) toolId: string,
  ): Promise<void> {
    return this.agentsService.removeTool(id, toolId);
  }

  @Patch(':id/toggle-active')
  @ApiOperation({ summary: 'Toggle agent active status' })
  @ApiResponse({ status: 200, description: 'Agent status toggled', type: Agent })
  toggleActive(@Param('id', ParseUUIDPipe) id: string): Promise<Agent> {
    return this.agentsService.toggleActive(id);
  }
}
