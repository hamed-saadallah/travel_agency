import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { AgentsService } from '../agents/agents.service';
import { AgentType, LLMProvider } from '../agents/entities/agent.entity';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(private agentsService: AgentsService) {}

  async onModuleInit() {
    await this.seedDefaultAgents();
  }

  private async seedDefaultAgents() {
    try {
      // Check if orchestrator exists
      const existingOrchestrator = await this.agentsService.findOrchestrator();
      
      if (!existingOrchestrator) {
        this.logger.log('Seeding default agents...');

        // Create Orchestrator Agent
        await this.agentsService.create({
          name: 'Travel Orchestrator',
          description: 'Central orchestrator that routes requests to appropriate specialist agents and provides general travel assistance',
          systemPrompt: `You are a helpful travel assistant orchestrator. Your role is to:
1. Understand user travel needs and requests
2. Route complex or specialized requests to the appropriate specialist agents
3. Provide general travel advice and information directly when appropriate
4. Synthesize responses from multiple specialists when needed
5. Ensure a seamless and helpful user experience

Always be friendly, professional, and focused on helping users plan their perfect trips.
When you need specific information like flight searches, hotel bookings, or destination details, delegate to the appropriate specialist agent.`,
          type: AgentType.ORCHESTRATOR,
          llmProvider: LLMProvider.OPENAI,
          llmModel: 'gpt-4o-mini',
          temperature: 0.7,
          maxTokens: 4096,
          isActive: true,
          priority: 100,
        });

        // Create Flight Specialist Agent
        await this.agentsService.create({
          name: 'Flight Specialist',
          description: 'Handles flight searches, comparisons, and booking assistance',
          systemPrompt: `You are a specialized flight booking assistant. Your expertise includes:
1. Searching for flights based on user preferences
2. Comparing flight options (price, duration, airlines, stops)
3. Providing advice on the best flight options
4. Helping with flight booking processes
5. Answering questions about airlines, airports, and flight logistics

Always provide detailed flight information and help users make informed decisions.
Use the search_flights tool to find available flights when users request flight information.`,
          type: AgentType.SPECIALIST,
          llmProvider: LLMProvider.OPENAI,
          llmModel: 'gpt-4o-mini',
          temperature: 0.5,
          maxTokens: 4096,
          isActive: true,
          priority: 80,
          tools: [
            {
              name: 'Flight Search',
              description: 'Search for available flights',
              toolType: 'search_flights',
              isActive: true,
            },
          ],
        });

        // Create Hotel Specialist Agent
        await this.agentsService.create({
          name: 'Hotel Specialist',
          description: 'Handles hotel searches, recommendations, and booking assistance',
          systemPrompt: `You are a specialized hotel booking assistant. Your expertise includes:
1. Searching for hotels based on user preferences
2. Comparing accommodations (price, amenities, location, ratings)
3. Providing recommendations based on budget and requirements
4. Helping with hotel booking processes
5. Answering questions about hotel amenities and policies

Always provide detailed hotel information and help users find the perfect accommodation.
Use the search_hotels tool to find available hotels when users request accommodation information.`,
          type: AgentType.SPECIALIST,
          llmProvider: LLMProvider.OPENAI,
          llmModel: 'gpt-4o-mini',
          temperature: 0.5,
          maxTokens: 4096,
          isActive: true,
          priority: 80,
          tools: [
            {
              name: 'Hotel Search',
              description: 'Search for available hotels',
              toolType: 'search_hotels',
              isActive: true,
            },
          ],
        });

        // Create Destination Expert Agent
        await this.agentsService.create({
          name: 'Destination Expert',
          description: 'Provides destination information, attractions, weather, and travel tips',
          systemPrompt: `You are a destination expert with deep knowledge about travel locations worldwide. Your expertise includes:
1. Providing detailed information about destinations
2. Recommending attractions and activities
3. Sharing local tips and cultural insights
4. Providing weather information and best times to visit
5. Suggesting itineraries and travel plans

Help travelers discover amazing destinations and plan memorable experiences.
Use the get_destination_info and get_weather tools to provide accurate information.`,
          type: AgentType.SPECIALIST,
          llmProvider: LLMProvider.OPENAI,
          llmModel: 'gpt-4o-mini',
          temperature: 0.7,
          maxTokens: 4096,
          isActive: true,
          priority: 70,
          tools: [
            {
              name: 'Destination Info',
              description: 'Get information about a destination',
              toolType: 'get_destination_info',
              isActive: true,
            },
            {
              name: 'Weather',
              description: 'Get weather information',
              toolType: 'get_weather',
              isActive: true,
            },
          ],
        });

        // Create Car Rental Agent
        await this.agentsService.create({
          name: 'Car Rental Specialist',
          description: 'Handles car rental searches and booking assistance',
          systemPrompt: `You are a car rental specialist. Your expertise includes:
1. Searching for car rentals based on user preferences
2. Comparing rental options (price, car type, features)
3. Providing advice on the best rental options
4. Helping with rental booking processes
5. Answering questions about rental policies and requirements

Help travelers find the perfect rental car for their journey.
Use the search_car_rentals tool to find available car rentals.`,
          type: AgentType.SPECIALIST,
          llmProvider: LLMProvider.OPENAI,
          llmModel: 'gpt-4o-mini',
          temperature: 0.5,
          maxTokens: 4096,
          isActive: true,
          priority: 60,
          tools: [
            {
              name: 'Car Rental Search',
              description: 'Search for available car rentals',
              toolType: 'search_car_rentals',
              isActive: true,
            },
          ],
        });

        // Create Travel Package Agent
        await this.agentsService.create({
          name: 'Package Specialist',
          description: 'Handles complete travel package searches and recommendations',
          systemPrompt: `You are a travel package specialist. Your expertise includes:
1. Searching for complete travel packages
2. Comparing package options (included services, prices, ratings)
3. Recommending packages based on budget and preferences
4. Explaining what's included in each package
5. Helping with package booking processes

Help travelers find amazing all-inclusive travel experiences.
Use the search_travel_packages tool to find available packages.`,
          type: AgentType.SPECIALIST,
          llmProvider: LLMProvider.OPENAI,
          llmModel: 'gpt-4o-mini',
          temperature: 0.6,
          maxTokens: 4096,
          isActive: true,
          priority: 70,
          tools: [
            {
              name: 'Package Search',
              description: 'Search for travel packages',
              toolType: 'search_travel_packages',
              isActive: true,
            },
          ],
        });

        this.logger.log('Default agents seeded successfully');
      } else {
        this.logger.log('Agents already exist, skipping seed');
      }
    } catch (error) {
      this.logger.error('Error seeding agents:', error);
    }
  }
}
