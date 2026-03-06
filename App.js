// frontend/src/App.js
import { useState, useCallback, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import './styles.css';

import { InputNode } from './nodes/InputNode';
import { OutputNode } from './nodes/OutputNode';
import { LLMNode } from './nodes/LLMNode';
import { TextNode } from './nodes/TextNode';
import { APINode, ConditionalNode, TransformNode, NoteNode, VectorStoreNode } from './nodes/ExtraNodes';
import { Toolbar } from './components/Toolbar';
import { PipelineAlert } from './components/PipelineAlert';
import { RunResultModal } from './components/RunResultModal';
import { submitPipeline } from './submit';

const nodeTypes = {
  customInput: InputNode,
  customOutput: OutputNode,
  llm: LLMNode,
  text: TextNode,
  api: APINode,
  conditional: ConditionalNode,
  transform: TransformNode,
  note: NoteNode,
  vectorstore: VectorStoreNode,
};

let nodeIdCounter = 1;

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [alertResult, setAlertResult] = useState(null);
  const [runResult, setRunResult] = useState(null);
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#6366f1' } }, eds)),
    [setEdges]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow');
      if (!type || !reactFlowInstance) return;
      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      const id = `node_${nodeIdCounter++}`;
      const newNode = {
        id,
        type,
        position,
        data: {
          onChange: (nodeId, field, value) => {
            setNodes((nds) =>
              nds.map((n) =>
                n.id === nodeId ? { ...n, data: { ...n.data, [field]: value } } : n
              )
            );
          },
        },
      };
      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const result = await submitPipeline(nodes, edges);
      setAlertResult(result);
    } catch (err) {
      alert('Failed to connect to backend. Make sure the server is running at http://localhost:8000');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRun = async () => {
    // Collect input node values from user
    const inputValues = {};
    const inputNodes = nodes.filter(n => n.type === 'customInput' || n.type === 'input');

    if (inputNodes.length === 0) {
      alert('Please add at least one Input node to your pipeline.');
      return;
    }

    for (const n of inputNodes) {
      const name = n.data.inputName || 'input';
      const val = window.prompt(`Enter value for input "${name}":\n\nExample: "Artificial Intelligence"`);
      if (val === null) return; // user cancelled
      inputValues[name] = val;
    }

    setIsRunning(true);
    try {
      const response = await fetch('http://localhost:8000/pipelines/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes, edges, inputs: inputValues }),
      });
      const data = await response.json();
      setRunResult(data.outputs);
    } catch (err) {
      alert('Failed to run pipeline. Make sure the backend is running at http://localhost:8000');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="app">
      <Toolbar
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        onRun={handleRun}
        isRunning={isRunning}
      />
      <div className="canvas-wrapper" ref={reactFlowWrapper}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onInit={setReactFlowInstance}
          nodeTypes={nodeTypes}
          fitView
          defaultEdgeOptions={{ animated: true }}
          connectionLineStyle={{ stroke: '#6366f1', strokeWidth: 2 }}
          connectionLineType="smoothstep"
        >
          <Background variant="dots" gap={20} size={1} color="#2d2d3d" />
          <Controls className="flow-controls" />
          <MiniMap
            className="flow-minimap"
            nodeColor={(n) => {
              const colors = {
                customInput: '#10b981', customOutput: '#f43f5e', llm: '#8b5cf6',
                text: '#f59e0b', api: '#0ea5e9', conditional: '#f97316',
                transform: '#a78bfa', note: '#fbbf24', vectorstore: '#ec4899',
              };
              return colors[n.type] || '#6366f1';
            }}
          />
        </ReactFlow>
        {nodes.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🧩</div>
            <h2>Start Building</h2>
            <p>Drag nodes from the sidebar onto the canvas</p>
          </div>
        )}
      </div>
      {alertResult && (
        <PipelineAlert result={alertResult} onClose={() => setAlertResult(null)} />
      )}
      {runResult && (
        <RunResultModal result={runResult} onClose={() => setRunResult(null)} />
      )}
    </div>
  );
}