// frontend/src/nodes/OutputNode.js
import { createNode } from './BaseNode';

export const OutputNode = createNode({
  title: 'Output',
  category: 'Sink',
  color: '#f43f5e',
  icon: '📤',
  inputs: [{ id: 'value', label: 'Value' }],
  renderContent: (data, handleChange) => (
    <div className="node-fields">
      <label className="field-label">Name</label>
      <input
        className="node-input"
        type="text"
        placeholder="output_name"
        value={data.outputName || ''}
        onChange={handleChange('outputName')}
      />
      <label className="field-label">Type</label>
      <select className="node-select" value={data.outputType || 'text'} onChange={handleChange('outputType')}>
        <option value="text">Text</option>
        <option value="image">Image</option>
        <option value="file">File</option>
      </select>
    </div>
  ),
});