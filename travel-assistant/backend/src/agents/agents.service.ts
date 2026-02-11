import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Agent, AgentType } from './entities/agent.entity';
import { AgentTool } from './entities/agent-tool.entity';
import { CreateAgentDto } from './dto/create-agent.dto';
import { UpdateAgentDto } from './dto/update-agent.dto';

@Injectable()
export class AgentsService {
  constructor(
    @InjectRepository(Agent)
    private agentRepository: Repository<Agent>,
    @InjectRepository(AgentTool)
    private agentToolRepository: Repository<AgentTool>,
  ) {}

  async create(createAgentDto: CreateAgentDto): Promise<Agent> {
    const existingAgent = await this.agentRepository.findOne({
      where: { name: createAgentDto.name },
    });

    if (existingAgent) {
      throw new ConflictException(`Agent with name "${createAgentDto.name}" already exists`);
    }

    const { tools, ...agentData } = createAgentDto;

    const agent = this.agentRepository.create(agentData);
    const savedAgent = await this.agentRepository.save(agent);

    if (tools && tools.length > 0) {
      const agentTools = tools.map((tool) =>
        this.agentToolRepository.create({
          ...tool,
          agentId: savedAgent.id,
        }),
      );
      await this.agentToolRepository.save(agentTools);
    }

    return this.findOne(savedAgent.id);
  }

  async findAll(): Promise<Agent[]> {
    return this.agentRepository.find({
      relations: ['tools'],
      order: { priority: 'DESC', createdAt: 'ASC' },
    });
  }

  async findActive(): Promise<Agent[]> {
    return this.agentRepository.find({
      where: { isActive: true },
      relations: ['tools'],
      order: { priority: 'DESC', createdAt: 'ASC' },
    });
  }

  async findOrchestrator(): Promise<Agent | null> {
    return this.agentRepository.findOne({
      where: { type: AgentType.ORCHESTRATOR, isActive: true },
      relations: ['tools'],
    });
  }

  async findSpecialists(): Promise<Agent[]> {
    return this.agentRepository.find({
      where: { type: AgentType.SPECIALIST, isActive: true },
      relations: ['tools'],
      order: { priority: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Agent> {
    const agent = await this.agentRepository.findOne({
      where: { id },
      relations: ['tools'],
    });

    if (!agent) {
      throw new NotFoundException(`Agent with ID "${id}" not found`);
    }

    return agent;
  }

  async findByName(name: string): Promise<Agent> {
    const agent = await this.agentRepository.findOne({
      where: { name },
      relations: ['tools'],
    });

    if (!agent) {
      throw new NotFoundException(`Agent with name "${name}" not found`);
    }

    return agent;
  }

  async update(id: string, updateAgentDto: UpdateAgentDto): Promise<Agent> {
    const agent = await this.findOne(id);

    const { tools, ...agentData } = updateAgentDto;

    // Update agent data
    Object.assign(agent, agentData);
    await this.agentRepository.save(agent);

    // Update tools if provided
    if (tools !== undefined) {
      // Remove existing tools
      await this.agentToolRepository.delete({ agentId: id });

      // Add new tools
      if (tools.length > 0) {
        const agentTools = tools.map((tool) =>
          this.agentToolRepository.create({
            ...tool,
            agentId: id,
          }),
        );
        await this.agentToolRepository.save(agentTools);
      }
    }

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const agent = await this.findOne(id);
    await this.agentRepository.remove(agent);
  }

  async addTool(agentId: string, toolData: Partial<AgentTool>): Promise<AgentTool> {
    await this.findOne(agentId);

    const tool = this.agentToolRepository.create({
      ...toolData,
      agentId,
    });

    return this.agentToolRepository.save(tool);
  }

  async removeTool(agentId: string, toolId: string): Promise<void> {
    const tool = await this.agentToolRepository.findOne({
      where: { id: toolId, agentId },
    });

    if (!tool) {
      throw new NotFoundException(`Tool with ID "${toolId}" not found for agent "${agentId}"`);
    }

    await this.agentToolRepository.remove(tool);
  }

  async toggleActive(id: string): Promise<Agent> {
    const agent = await this.findOne(id);
    agent.isActive = !agent.isActive;
    return this.agentRepository.save(agent);
  }
}
