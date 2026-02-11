import { useState, useEffect } from 'react';
import { 
  Bot, 
  Plus, 
  Trash2, 
  Power, 
  PowerOff,
  ChevronDown,
  ChevronUp,
  Wrench,
  Edit,
  X,
  Save,
  AlertCircle
} from 'lucide-react';
import { agentApi, toolsApi } from '../services/api';
import type { Agent, CreateAgentDto, AvailableTool } from '../types';

function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [availableTools, setAvailableTools] = useState<AvailableTool[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedAgent, setExpandedAgent] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAgents();
    loadTools();
  }, []);

  const loadAgents = async () => {
    try {
      setLoading(true);
      const data = await agentApi.getAll();
      setAgents(data);
    } catch (err) {
      setError('Failed to load agents');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadTools = async () => {
    try {
      const { tools } = await toolsApi.getAvailable();
      setAvailableTools(tools);
    } catch (err) {
      console.error('Failed to load tools:', err);
    }
  };

  const handleToggleActive = async (agent: Agent) => {
    try {
      const updated = await agentApi.toggleActive(agent.id);
      setAgents(prev => prev.map(a => a.id === agent.id ? updated : a));
    } catch (err) {
      setError('Failed to toggle agent status');
      console.error(err);
    }
  };

  const handleDeleteAgent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this agent?')) return;
    
    try {
      await agentApi.delete(id);
      setAgents(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      setError('Failed to delete agent');
      console.error(err);
    }
  };

  const getLLMProviderColor = (provider: string) => {
    switch (provider) {
      case 'openai': return 'bg-green-100 text-green-700';
      case 'anthropic': return 'bg-orange-100 text-orange-700';
      case 'google': return 'bg-blue-100 text-blue-700';
      case 'ollama': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getAgentTypeColor = (type: string) => {
    return type === 'orchestrator' 
      ? 'bg-primary-100 text-primary-700' 
      : 'bg-accent-100 text-accent-700';
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" />
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Agent Management</h1>
            <p className="text-gray-500 mt-1">
              Configure and manage your AI agents
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Agent
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <span className="text-red-700">{error}</span>
            <button 
              onClick={() => setError(null)}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Agents list */}
        <div className="space-y-4">
          {agents.map((agent) => (
            <div
              key={agent.id}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden"
            >
              {/* Agent header */}
              <div 
                className="flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedAgent(expandedAgent === agent.id ? null : agent.id)}
              >
                <div className={`p-3 rounded-xl ${
                  agent.isActive ? 'bg-gradient-to-br from-accent-400 to-primary-500' : 'bg-gray-200'
                }`}>
                  <Bot className="w-6 h-6 text-white" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900">{agent.name}</h3>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${getAgentTypeColor(agent.type)}`}>
                      {agent.type}
                    </span>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${getLLMProviderColor(agent.llmProvider)}`}>
                      {agent.llmProvider}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 truncate">{agent.description}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleActive(agent);
                    }}
                    className={`p-2 rounded-lg transition-colors ${
                      agent.isActive 
                        ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                        : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                    }`}
                    title={agent.isActive ? 'Active' : 'Inactive'}
                  >
                    {agent.isActive ? <Power className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingAgent(agent);
                    }}
                    className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>

                  {agent.type !== 'orchestrator' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteAgent(agent.id);
                      }}
                      className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  {expandedAgent === agent.id ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </div>

              {/* Expanded details */}
              {expandedAgent === agent.id && (
                <div className="border-t border-gray-200 p-4 bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Configuration</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Model:</span>
                          <span className="font-medium">{agent.llmModel}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Temperature:</span>
                          <span className="font-medium">{agent.temperature}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Max Tokens:</span>
                          <span className="font-medium">{agent.maxTokens}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Priority:</span>
                          <span className="font-medium">{agent.priority}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Tools ({agent.tools?.length || 0})</h4>
                      <div className="space-y-2">
                        {agent.tools?.length > 0 ? (
                          agent.tools.map((tool) => (
                            <div
                              key={tool.id}
                              className="flex items-center gap-2 p-2 bg-white rounded-lg border border-gray-200"
                            >
                              <Wrench className="w-4 h-4 text-gray-400" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-700">{tool.name}</p>
                                <p className="text-xs text-gray-500 truncate">{tool.toolType}</p>
                              </div>
                              <span className={`w-2 h-2 rounded-full ${tool.isActive ? 'bg-green-400' : 'bg-gray-300'}`} />
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-gray-500 italic">No tools configured</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">System Prompt</h4>
                    <div className="p-3 bg-white rounded-lg border border-gray-200 text-sm text-gray-600 max-h-40 overflow-y-auto whitespace-pre-wrap">
                      {agent.systemPrompt}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          {agents.length === 0 && (
            <div className="text-center py-12">
              <Bot className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No agents configured</h3>
              <p className="text-gray-500 mb-4">Create your first agent to get started</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create Agent
              </button>
            </div>
          )}
        </div>

        {/* Create/Edit Modal */}
        {(showCreateModal || editingAgent) && (
          <AgentModal
            agent={editingAgent}
            availableTools={availableTools}
            onClose={() => {
              setShowCreateModal(false);
              setEditingAgent(null);
            }}
            onSave={async (data) => {
              try {
                if (editingAgent) {
                  const updated = await agentApi.update(editingAgent.id, data);
                  setAgents(prev => prev.map(a => a.id === editingAgent.id ? updated : a));
                } else {
                  const created = await agentApi.create(data);
                  setAgents(prev => [...prev, created]);
                }
                setShowCreateModal(false);
                setEditingAgent(null);
              } catch (err) {
                setError('Failed to save agent');
                console.error(err);
              }
            }}
          />
        )}
      </div>
    </div>
  );
}

interface AgentModalProps {
  agent: Agent | null;
  availableTools: AvailableTool[];
  onClose: () => void;
  onSave: (data: CreateAgentDto) => Promise<void>;
}

function AgentModal({ agent, availableTools, onClose, onSave }: AgentModalProps) {
  const [formData, setFormData] = useState<CreateAgentDto>({
    name: agent?.name || '',
    description: agent?.description || '',
    systemPrompt: agent?.systemPrompt || '',
    type: agent?.type || 'specialist',
    llmProvider: agent?.llmProvider || 'openai',
    llmModel: agent?.llmModel || 'gpt-4o-mini',
    temperature: agent?.temperature || 0.7,
    maxTokens: agent?.maxTokens || 4096,
    isActive: agent?.isActive ?? true,
    priority: agent?.priority || 50,
    tools: agent?.tools?.map(t => ({
      name: t.name,
      description: t.description,
      toolType: t.toolType,
    })) || [],
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
    } finally {
      setSaving(false);
    }
  };

  const toggleTool = (tool: AvailableTool) => {
    const existingIndex = formData.tools?.findIndex(t => t.toolType === tool.name) ?? -1;
    
    if (existingIndex >= 0) {
      setFormData(prev => ({
        ...prev,
        tools: prev.tools?.filter((_, i) => i !== existingIndex),
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        tools: [...(prev.tools || []), {
          name: tool.name.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
          description: tool.description,
          toolType: tool.name,
        }],
      }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            {agent ? 'Edit Agent' : 'Create Agent'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-130px)]">
          <div className="p-6 space-y-6">
            {/* Basic info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={formData.type}
                  onChange={e => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="specialist">Specialist</option>
                  <option value="orchestrator">Orchestrator</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input
                type="text"
                value={formData.description}
                onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>

            {/* LLM Configuration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">LLM Provider</label>
                <select
                  value={formData.llmProvider}
                  onChange={e => setFormData(prev => ({ ...prev, llmProvider: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="openai">OpenAI</option>
                  <option value="anthropic">Anthropic</option>
                  <option value="google">Google</option>
                  <option value="ollama">Ollama</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                <input
                  type="text"
                  value={formData.llmModel}
                  onChange={e => setFormData(prev => ({ ...prev, llmModel: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Temperature ({formData.temperature})
                </label>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={formData.temperature}
                  onChange={e => setFormData(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Tokens</label>
                <input
                  type="number"
                  value={formData.maxTokens}
                  onChange={e => setFormData(prev => ({ ...prev, maxTokens: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <input
                  type="number"
                  value={formData.priority}
                  onChange={e => setFormData(prev => ({ ...prev, priority: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            {/* System Prompt */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">System Prompt</label>
              <textarea
                value={formData.systemPrompt}
                onChange={e => setFormData(prev => ({ ...prev, systemPrompt: e.target.value }))}
                rows={5}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>

            {/* Tools */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tools</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {availableTools.map((tool) => {
                  const isSelected = formData.tools?.some(t => t.toolType === tool.name);
                  return (
                    <button
                      key={tool.name}
                      type="button"
                      onClick={() => toggleTool(tool)}
                      className={`p-3 text-left rounded-lg border-2 transition-all ${
                        isSelected
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Wrench className={`w-4 h-4 ${isSelected ? 'text-primary-500' : 'text-gray-400'}`} />
                        <span className="font-medium text-sm text-gray-700">
                          {tool.name.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{tool.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:bg-gray-300 transition-colors"
            >
              {saving ? (
                <>
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {agent ? 'Update Agent' : 'Create Agent'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AgentsPage;
