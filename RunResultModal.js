// frontend/src/components/RunResultModal.js
import { useEffect } from 'react';

export const RunResultModal = ({ result, onClose }) => {
  useEffect(() => {
    const handler = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!result) return null;

  const entries = Object.entries(result);

  return (
    <div className="alert-overlay" onClick={onClose}>
      <div className="alert-modal run-modal" onClick={(e) => e.stopPropagation()}>
        <div className="alert-header">
          <span className="alert-icon">⚡</span>
          <h2 className="alert-title">Pipeline Output</h2>
          <button className="alert-close" onClick={onClose}>✕</button>
        </div>
        <div className="alert-body">
          {entries.length === 0 ? (
            <p className="alert-message">No output nodes found in pipeline.</p>
          ) : (
            entries.map(([name, value]) => (
              <div key={name} className="run-output-block">
                <div className="run-output-label">📤 {name}</div>
                <div className="run-output-value">{value}</div>
              </div>
            ))
          )}
        </div>
        <div className="alert-footer">
          <button className="btn-primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};