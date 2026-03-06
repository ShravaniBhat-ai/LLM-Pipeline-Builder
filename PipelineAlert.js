// frontend/src/components/PipelineAlert.js
import { useEffect } from 'react';

export const PipelineAlert = ({ result, onClose }) => {
  useEffect(() => {
    const handler = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!result) return null;

  const { num_nodes, num_edges, is_dag } = result;

  return (
    <div className="alert-overlay" onClick={onClose}>
      <div className="alert-modal" onClick={(e) => e.stopPropagation()}>
        <div className="alert-header">
          <span className="alert-icon">📊</span>
          <h2 className="alert-title">Pipeline Analysis</h2>
          <button className="alert-close" onClick={onClose}>✕</button>
        </div>
        <div className="alert-body">
          <div className="stat-row">
            <div className="stat-card">
              <div className="stat-value">{num_nodes}</div>
              <div className="stat-label">Nodes</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{num_edges}</div>
              <div className="stat-label">Edges</div>
            </div>
            <div className={`stat-card ${is_dag ? 'stat-success' : 'stat-error'}`}>
              <div className="stat-value">{is_dag ? '✓' : '✗'}</div>
              <div className="stat-label">Valid DAG</div>
            </div>
          </div>
          <p className="alert-message">
            {is_dag
              ? '✅ Your pipeline is a valid directed acyclic graph — ready to run!'
              : '⚠️ Your pipeline contains cycles. Please remove circular dependencies before running.'}
          </p>
        </div>
        <div className="alert-footer">
          <button className="btn-primary" onClick={onClose}>Got it</button>
        </div>
      </div>
    </div>
  );
};