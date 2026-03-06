// frontend/src/nodes/BaseNode.js
import { Handle, Position } from 'reactflow';

/**
 * BaseNode abstraction - creates a reusable node component.
 * @param {Object} config - Node configuration
 * @param {string} config.title - Display title
 * @param {string} config.category - Category (e.g., "Input", "Output", "LLM", "Logic")
 * @param {string} config.color - Accent color for the node header
 * @param {string} config.icon - Emoji or icon string
 * @param {Array}  config.inputs  - Array of { id, label, position? } for input handles
 * @param {Array}  config.outputs - Array of { id, label, position? } for output handles
 * @param {Function} config.renderContent - (data, onChange) => JSX for node body
 */
export function createNode({ title, category, color, icon, inputs = [], outputs = [], renderContent }) {
  const NodeComponent = ({ id, data }) => {
    const handleChange = (field) => (e) => {
      if (data.onChange) data.onChange(id, field, e.target.value);
    };

    const inputCount = inputs.length;
    const outputCount = outputs.length;

    return (
      <div className="base-node" style={{ '--node-accent': color || '#6366f1' }}>
        <div className="node-header">
          <span className="node-icon">{icon || '⚙️'}</span>
          <div className="node-title-block">
            <span className="node-category">{category}</span>
            <span className="node-title">{title}</span>
          </div>
        </div>
        <div className="node-body">
          {renderContent ? renderContent(data, handleChange, id) : null}
        </div>

        {/* Input Handles */}
        {inputs.map((input, i) => (
          <Handle
            key={`input-${input.id}`}
            type="target"
            position={input.position || Position.Left}
            id={`${id}-${input.id}`}
            style={{ top: inputCount === 1 ? '50%' : `${(i + 1) * 100 / (inputCount + 1)}%` }}
            className="node-handle node-handle-input"
            title={input.label}
          />
        ))}

        {/* Output Handles */}
        {outputs.map((output, i) => (
          <Handle
            key={`output-${output.id}`}
            type="source"
            position={output.position || Position.Right}
            id={`${id}-${output.id}`}
            style={{ top: outputCount === 1 ? '50%' : `${(i + 1) * 100 / (outputCount + 1)}%` }}
            className="node-handle node-handle-output"
            title={output.label}
          />
        ))}
      </div>
    );
  };

  NodeComponent.displayName = `${title}Node`;
  return NodeComponent;
}