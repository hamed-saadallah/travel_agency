# Travel Agency Assistant

An AI-powered travel agency assistant built with a multi-agent architecture using LangChain for orchestration, NestJS for the backend, React for the frontend, and PostgreSQL for data persistence.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React Frontend                            │
│  (Chat Interface, Agent Management, Conversation History)    │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                    NestJS Backend                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Orchestrator Service                     │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │           Central Orchestrator Agent            │  │   │
│  │  │   (Routes requests to specialist agents)        │  │   │
│  │  └──────────────────┬─────────────────────────────┘  │   │
│  │                     │                                 │   │
│  │    ┌────────────────┼────────────────┐               │   │
│  │    ▼                ▼                ▼               │   │
│  │  ┌─────┐        ┌─────┐        ┌─────┐              │   │
│  │  │Flight│        │Hotel│        │Dest.│    ...       │   │
│  │  │Agent │        │Agent│        │Agent│              │   │
│  │  └──┬──┘        └──┬──┘        └──┬──┘              │   │
│  │     │              │              │                  │   │
│  │  ┌──┴──┐        ┌──┴──┐        ┌──┴──┐              │   │
│  │  │Tools│        │Tools│        │Tools│              │   │
│  │  └─────┘        └─────┘        └─────┘              │   │
│  └──────────────────────────────────────────────────────┘   │
│                            │                                 │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                  LLM Factory                          │   │
│  │  (Configurable LLM per agent: OpenAI, Anthropic, etc)│   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                    PostgreSQL Database                       │
│  (Agents, Tools, Conversations, Messages)                    │
└─────────────────────────────────────────────────────────────┘
```

## Features

### Multi-Agent System
- **Central Orchestrator**: Routes user requests to appropriate specialist agents
- **Specialist Agents**: Handle specific travel domains (flights, hotels, destinations, etc.)
- **Dynamic Agent Creation**: Add new agents through the UI or API
- **Configurable LLMs**: Each agent can use a different LLM provider and model

### Available Tools
- `search_flights` - Search for available flights
- `search_hotels` - Search for hotel accommodations
- `search_car_rentals` - Search for car rentals
- `get_destination_info` - Get destination information and attractions
- `search_travel_packages` - Search for complete travel packages
- `create_booking` - Create booking reservations
- `get_weather` - Get weather forecasts

### LLM Providers
- OpenAI (GPT-4, GPT-4o-mini, etc.)
- Anthropic (Claude) - Coming soon
- Google (Gemini) - Coming soon
- Ollama (Local models) - Coming soon

## Tech Stack

- **Backend**: NestJS with TypeScript
- **Frontend**: React with Vite and TypeScript
- **Agent Framework**: LangChain
- **Database**: PostgreSQL with TypeORM
- **Styling**: Tailwind CSS

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- OpenAI API key (for default LLM)

### Database Setup

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE travel_assistant;"
```

### Backend Setup

```bash
cd travel-assistant/backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database credentials and API keys

# Start development server
npm run start:dev
```

### Frontend Setup

```bash
cd travel-assistant/frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Documentation: http://localhost:3001/api/docs

## API Endpoints

### Agents
- `GET /api/agents` - List all agents
- `GET /api/agents/active` - List active agents
- `GET /api/agents/orchestrator` - Get orchestrator agent
- `GET /api/agents/specialists` - List specialist agents
- `POST /api/agents` - Create a new agent
- `PATCH /api/agents/:id` - Update an agent
- `DELETE /api/agents/:id` - Delete an agent
- `PATCH /api/agents/:id/toggle-active` - Toggle agent status

### Conversations
- `GET /api/conversations` - List all conversations
- `GET /api/conversations/:id` - Get conversation with messages
- `POST /api/conversations` - Create a new conversation
- `DELETE /api/conversations/:id` - Delete a conversation

### Chat
- `POST /api/chat/start` - Start a new conversation
- `POST /api/chat/:conversationId/message` - Send a message

### Tools
- `GET /api/tools` - List available tools
- `GET /api/tools/types` - List tool type identifiers

## Creating a New Agent

You can create new agents through the UI or API:

```bash
curl -X POST http://localhost:3001/api/agents \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Custom Travel Agent",
    "description": "Handles custom travel requests",
    "systemPrompt": "You are a helpful travel assistant...",
    "type": "specialist",
    "llmProvider": "openai",
    "llmModel": "gpt-4o-mini",
    "temperature": 0.7,
    "maxTokens": 4096,
    "tools": [
      {
        "name": "Flight Search",
        "description": "Search for flights",
        "toolType": "search_flights"
      }
    ]
  }'
```

## Default Agents

The system comes with pre-configured agents:

1. **Travel Orchestrator** - Central agent that routes requests
2. **Flight Specialist** - Handles flight searches and bookings
3. **Hotel Specialist** - Handles hotel searches and recommendations
4. **Destination Expert** - Provides destination information
5. **Car Rental Specialist** - Handles car rental searches
6. **Package Specialist** - Handles travel package searches

## Project Structure

```
travel-assistant/
├── backend/
│   ├── src/
│   │   ├── agents/           # Agent management module
│   │   ├── conversations/    # Conversation management module
│   │   ├── orchestrator/     # LangChain orchestration module
│   │   ├── tools/            # Travel tools definitions
│   │   ├── common/           # Shared utilities and seed data
│   │   ├── app.module.ts     # Main application module
│   │   └── main.ts           # Application entry point
│   ├── .env                  # Environment configuration
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API services
│   │   ├── types/            # TypeScript types
│   │   ├── App.tsx           # Main app component
│   │   └── main.tsx          # Entry point
│   └── package.json
└── README.md
```

## License

MIT
