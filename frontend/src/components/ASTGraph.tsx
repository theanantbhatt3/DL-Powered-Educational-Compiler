import { useEffect } from 'react';
import {
  ReactFlow,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import CustomNode from './CustomNode';

const nodeTypes = {
  custom: CustomNode,
};

export default function ASTGraph({ parseTree, theme }: { parseTree: any, theme: string }) {
  const [nodes, setNodes, onNodesChange] = useNodesState<any>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<any>([]);

  useEffect(() => {
    if (!parseTree) return;

    const initialNodes: any[] = [];
    const initialEdges: any[] = [];
    let idCounter = 0;

    const traverse = (node: any, parentId: string | null = null, depth: number = 0, index: number = 0, totalSiblings: number = 1) => {
      const currentId = `node_${idCounter++}`;
      const isRoot = parentId === null;
      
      const labelStr = isRoot ? node.name : `${node.name}\n${node.value ? `(${node.value})` : ''}`;

      // Improved Layout Calculation mimicking dagre (without introducing a new dependency)
      const xSpacing = 220;
      const ySpacing = 150;
      const offsetX = 400;
      const offsetY = 50;
      
      const childCount = node.children ? node.children.length : 0;
      // center nodes relative to siblings
      const xPos = offsetX + (isRoot ? 0 : (index - (totalSiblings - 1) / 2) * xSpacing);
      const yPos = offsetY + (depth * ySpacing);

      initialNodes.push({
        id: currentId,
        type: 'custom',
        data: { 
          label: labelStr.trim(), 
          isRoot, 
          theme, 
          nodeType: node.name 
        },
        position: { x: xPos, y: yPos },
      });

      if (parentId) {
        initialEdges.push({
          id: `e${parentId}-${currentId}`,
          source: parentId,
          target: currentId,
          animated: true,
          style: { 
            stroke: theme === 'cyberpunk' ? '#ea580c' : (theme === 'light' ? '#3b82f6' : '#8b5cf6'),
            strokeWidth: theme === 'cyberpunk' ? 2 : 1.5,
          }
        });
      }

      if (node.children) {
        node.children.forEach((child: any, i: number) => traverse(child, currentId, depth + 1, i, childCount));
      }
    };

    traverse(parseTree, null, 0, 0, 1);

    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [parseTree, theme, setNodes, setEdges]);

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        colorMode={theme === 'light' ? 'light' : 'dark'}
      >
        <Background gap={24} size={2} color={theme === 'cyberpunk' ? '#ea580c' : (theme === 'light' ? '#cbd5e1' : '#334155')} />
        <Controls className={theme === 'cyberpunk' ? 'bg-black border-yellow-500 rounded-none' : ''} />
      </ReactFlow>
    </div>
  );
}
