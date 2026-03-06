// frontend/src/nodes/LLMNode.js
import { createNode } from './BaseNode';

export const LLMNode = createNode({
  title: 'LLM',
  category: 'AI',
  color: '#8b5cf6',
  icon: '🧠',
  inputs: [
    { id: 'system', label: 'System Prompt' },
    { id: 'prompt', label: 'User Prompt' },
  ],
  outputs: [{ id: 'response', label: 'Response' }],
  renderContent: (data, handleChange) => (
    <div className="node-fields">
      <label className="field-label">Model</label>
      <select className="node-select" value={data.model || 'gpt-4o'} onChange={handleChange('model')}>
        <option value="gpt-4o">GPT-4o</option>
        <option value="gpt-4o-mini">GPT-4o Mini</option>
        <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
        <option value="claude-3-haiku">Claude 3 Haiku</option>
        <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
      </select>
      <label className="field-label">Temperature</label>
      <input
        className="node-input"
        type="range"
        min="0" max="2" step="0.1"
        value={data.temperature || 0.7}
        onChange={handleChange('temperature')}
        style={{ width: '100%' }}
      />
      <span className="field-hint">{data.temperature || 0.7}</span>
    </div>
  ),
});