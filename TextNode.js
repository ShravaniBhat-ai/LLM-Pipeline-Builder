// frontend/src/nodes/TextNode.js
import { useState, useEffect, useRef } from 'react';
import { Handle, Position } from 'reactflow';

const VARIABLE_REGEX = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;

export const TextNode = ({ id, data }) => {
  const [text, setText] = useState(data.text || '');
  const [variables, setVariables] = useState([]);
  const textareaRef = useRef(null);

  // Extract variables from text
  useEffect(() => {
    const found = [];
    const seen = new Set();
    let match;
    const regex = new RegExp(VARIABLE_REGEX.source, 'g');
    while ((match = regex.exec(text)) !== null) {
      if (!seen.has(match[1])) {
        found.push(match[1]);
        seen.add(match[1]);
      }
    }
    setVariables(found);
  }, [text]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = Math.max(80, el.scrollHeight) + 'px';
    }
  }, [text]);

  const handleChange = (e) => {
    const val = e.target.value;
    setText(val);
    if (data.onChange) data.onChange(id, 'text', val);
  };

  // Compute min width based on longest line
  const lines = text.split('\n');
  const maxLen = Math.max(20, ...lines.map((l) => l.length));
  const nodeWidth = Math.min(500, Math.max(240, maxLen * 8 + 48));

  const outputCount = 1;

  return (
    <div className="base-node text-node" style={{ '--node-accent': '#f59e0b', width: nodeWidth }}>
      <div className="node-header">
        <span className="node-icon">📝</span>
        <div className="node-title-block">
          <span className="node-category">Utility</span>
          <span className="node-title">Text</span>
        </div>
      </div>
      <div className="node-body">
        <label className="field-label">Content</label>
        <textarea
          ref={textareaRef}
          className="node-textarea"
          value={text}
          onChange={handleChange}
          placeholder='Enter text... Use {{ variable }} for dynamic inputs'
          style={{ minHeight: 80, resize: 'none', overflow: 'hidden' }}
        />
        {variables.length > 0 && (
          <div className="variable-chips">
            {variables.map((v) => (
              <span key={v} className="variable-chip">{'{{' + v + '}}'}</span>
            ))}
          </div>
        )}
      </div>

      {/* Dynamic input handles for variables */}
      {variables.map((varName, i) => (
        <Handle
          key={`var-${varName}`}
          type="target"
          position={Position.Left}
          id={`${id}-${varName}`}
          style={{ top: `${(i + 1) * 100 / (variables.length + 1)}%` }}
          className="node-handle node-handle-input"
          title={varName}
        />
      ))}

      {/* Output handle */}
      <Handle
        type="source"
        position={Position.Right}
        id={`${id}-output`}
        style={{ top: '50%' }}
        className="node-handle node-handle-output"
        title="Output"
      />
    </div>
  );
};