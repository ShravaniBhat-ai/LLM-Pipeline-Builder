// frontend/src/nodes/InputNode.js
import { createNode } from './BaseNode';

export const InputNode = createNode({
  title: 'Input',
  category: 'Source',
  color: '#10b981',
  icon: '📥',
  outputs: [{ id: 'value', label: 'Value' }],
  renderContent: (data, handleChange) => (
    <div className="node-fields">
      <label className="field-label">Name</label>
      <input
        className="node-input"
        type="text"
        placeholder="input_name"
        value={data.inputName || ''}
        onChange={handleChange('inputName')}
      />
      <label className="field-label">Type</label>
      <select className="node-select" value={data.inputType || 'text'} onChange={handleChange('inputType')}>
        <option value="text">Text</option>
        <option value="number">Number</option>
        <option value="file">File</option>
        <option value="boolean">Boolean</option>
      </select>
    </div>
  ),
});