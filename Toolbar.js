// frontend/src/components/Toolbar.js
const NODE_TYPES = [
  { type: 'customInput', label: 'Input', icon: '📥', color: '#10b981' },
  { type: 'customOutput', label: 'Output', icon: '📤', color: '#f43f5e' },
  { type: 'llm', label: 'LLM', icon: '🧠', color: '#8b5cf6' },
  { type: 'text', label: 'Text', icon: '📝', color: '#f59e0b' },
  { type: 'api', label: 'API Request', icon: '🌐', color: '#0ea5e9' },
  { type: 'conditional', label: 'Condition', icon: '🔀', color: '#f97316' },
  { type: 'transform', label: 'Transform', icon: '⚗️', color: '#a78bfa' },
  { type: 'note', label: 'Note', icon: '🗒️', color: '#fbbf24' },
  { type: 'vectorstore', label: 'Vector Store', icon: '🗄️', color: '#ec4899' },
];

export const Toolbar = ({ onSubmit, isSubmitting, onRun, isRunning }) => {
  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="toolbar">
      <div className="toolbar-header">
        <div className="toolbar-logo">
          <span className="logo-icon">⚡</span>
          <span className="logo-text">VectorShift</span>
        </div>
      </div>

      <div className="toolbar-section">
        <h3 className="section-title">Nodes</h3>
        <div className="node-list">
          {NODE_TYPES.map(({ type, label, icon, color }) => (
            <div
              key={type}
              className="toolbar-node"
              style={{ '--node-accent': color }}
              draggable
              onDragStart={(e) => onDragStart(e, type)}
            >
              <span className="toolbar-node-icon">{icon}</span>
              <span className="toolbar-node-label">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="toolbar-footer">
        <button
          className={`btn-submit ${isSubmitting ? 'btn-loading' : ''}`}
          onClick={onSubmit}
          disabled={isSubmitting || isRunning}
        >
          {isSubmitting ? (
            <span>⏳ Analyzing...</span>
          ) : (
            <span>▶ Submit Pipeline</span>
          )}
        </button>

        <button
          className={`btn-run ${isRunning ? 'btn-loading' : ''}`}
          onClick={onRun}
          disabled={isRunning || isSubmitting}
          style={{ marginTop: '8px' }}
        >
          {isRunning ? (
            <span>⏳ Running...</span>
          ) : (
            <span>⚡ Run Pipeline</span>
          )}
        </button>
      </div>
    </div>
  );
};