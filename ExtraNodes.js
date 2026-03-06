// frontend/src/nodes/ExtraNodes.js
import { createNode } from './BaseNode';

// 1. API Request Node
export const APINode = createNode({
  title: 'API Request',
  category: 'Integration',
  color: '#0ea5e9',
  icon: '🌐',
  inputs: [
    { id: 'url', label: 'URL' },
    { id: 'body', label: 'Body' },
  ],
  outputs: [
    { id: 'response', label: 'Response' },
    { id: 'status', label: 'Status Code' },
  ],
  renderContent: (data, handleChange) => (
    <div className="node-fields">
      <label className="field-label">Method</label>
      <select className="node-select" value={data.method || 'GET'} onChange={handleChange('method')}>
        <option value="GET">GET</option>
        <option value="POST">POST</option>
        <option value="PUT">PUT</option>
        <option value="DELETE">DELETE</option>
        <option value="PATCH">PATCH</option>
      </select>
      <label className="field-label">Endpoint URL</label>
      <input className="node-input" placeholder="https://api.example.com/data" value={data.url || ''} onChange={handleChange('url')} />
    </div>
  ),
});

// 2. Conditional / If-Else Node
export const ConditionalNode = createNode({
  title: 'Condition',
  category: 'Logic',
  color: '#f97316',
  icon: '🔀',
  inputs: [{ id: 'input', label: 'Input' }],
  outputs: [
    { id: 'true', label: 'True Branch' },
    { id: 'false', label: 'False Branch' },
  ],
  renderContent: (data, handleChange) => (
    <div className="node-fields">
      <label className="field-label">Condition</label>
      <input className="node-input" placeholder="e.g. value > 10" value={data.condition || ''} onChange={handleChange('condition')} />
      <label className="field-label">Operator</label>
      <select className="node-select" value={data.operator || 'equals'} onChange={handleChange('operator')}>
        <option value="equals">Equals</option>
        <option value="contains">Contains</option>
        <option value="greater">Greater Than</option>
        <option value="less">Less Than</option>
        <option value="regex">Regex Match</option>
      </select>
    </div>
  ),
});

// 3. Data Transform Node
export const TransformNode = createNode({
  title: 'Transform',
  category: 'Utility',
  color: '#a78bfa',
  icon: '⚗️',
  inputs: [{ id: 'data', label: 'Data In' }],
  outputs: [{ id: 'result', label: 'Result' }],
  renderContent: (data, handleChange) => (
    <div className="node-fields">
      <label className="field-label">Operation</label>
      <select className="node-select" value={data.operation || 'uppercase'} onChange={handleChange('operation')}>
        <option value="uppercase">Uppercase</option>
        <option value="lowercase">Lowercase</option>
        <option value="trim">Trim</option>
        <option value="json_parse">JSON Parse</option>
        <option value="json_stringify">JSON Stringify</option>
        <option value="base64_encode">Base64 Encode</option>
        <option value="base64_decode">Base64 Decode</option>
      </select>
    </div>
  ),
});

// 4. Note / Comment Node (no handles)
export const NoteNode = createNode({
  title: 'Note',
  category: 'Meta',
  color: '#fbbf24',
  icon: '🗒️',
  inputs: [],
  outputs: [],
  renderContent: (data, handleChange) => (
    <div className="node-fields">
      <textarea
        className="node-textarea"
        placeholder="Add a comment or note here..."
        value={data.note || ''}
        onChange={handleChange('note')}
        style={{ minHeight: 80 }}
      />
    </div>
  ),
});

// 5. Vector Store Node
export const VectorStoreNode = createNode({
  title: 'Vector Store',
  category: 'Memory',
  color: '#ec4899',
  icon: '🗄️',
  inputs: [
    { id: 'query', label: 'Query' },
    { id: 'documents', label: 'Documents' },
  ],
  outputs: [
    { id: 'results', label: 'Results' },
    { id: 'score', label: 'Similarity Score' },
  ],
  renderContent: (data, handleChange) => (
    <div className="node-fields">
      <label className="field-label">Store Name</label>
      <input className="node-input" placeholder="my_vector_store" value={data.storeName || ''} onChange={handleChange('storeName')} />
      <label className="field-label">Top K Results</label>
      <input className="node-input" type="number" min="1" max="20" value={data.topK || 5} onChange={handleChange('topK')} />
      <label className="field-label">Embedding Model</label>
      <select className="node-select" value={data.embeddingModel || 'text-embedding-3-small'} onChange={handleChange('embeddingModel')}>
        <option value="text-embedding-3-small">text-embedding-3-small</option>
        <option value="text-embedding-3-large">text-embedding-3-large</option>
        <option value="text-embedding-ada-002">text-embedding-ada-002</option>
      </select>
    </div>
  ),
});