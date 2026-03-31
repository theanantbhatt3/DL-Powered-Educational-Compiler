import { Handle, Position } from '@xyflow/react';
import { FiCode, FiZap, FiBox, FiAlignLeft, FiAlertTriangle } from 'react-icons/fi';

export default function CustomNode({ data }: { data: any }) {
  const { label, isRoot, theme, nodeType } = data;
  
  let Icon = FiBox;
  let colorClass = 'text-blue-500';
  let borderClass = 'border-blue-500/30';
  let bgClass = 'bg-blue-500/10';

  // Attempt to categorize based on node structure
  if (isRoot) {
    Icon = FiZap;
    colorClass = theme === 'cyberpunk' ? 'text-yellow-400' : 'text-purple-500';
    borderClass = theme === 'cyberpunk' ? 'border-yellow-400' : 'border-purple-500';
    bgClass = theme === 'cyberpunk' ? 'bg-black' : 'bg-purple-500/10';
  } else if (nodeType === 'VariableDeclaration' || nodeType === 'FunctionDefinition') {
    Icon = FiCode;
    colorClass = theme === 'cyberpunk' ? 'text-yellow-600' : 'text-emerald-500';
    borderClass = theme === 'cyberpunk' ? 'border-yellow-600/50' : 'border-emerald-500/30';
    bgClass = theme === 'cyberpunk' ? 'bg-yellow-900/10' : 'bg-emerald-500/10';
  } else if (nodeType === 'IDENTIFIER' || nodeType === 'NUMBER' || nodeType === 'STRING') {
    Icon = FiAlignLeft;
    colorClass = theme === 'cyberpunk' ? 'text-orange-500' : 'text-indigo-400';
    borderClass = theme === 'cyberpunk' ? 'border-orange-500/30' : 'border-indigo-400/30';
    bgClass = theme === 'cyberpunk' ? 'bg-orange-900/10' : 'bg-indigo-400/5';
  } else if (nodeType === 'SyntaxError' || nodeType === 'ERROR') {
    Icon = FiAlertTriangle;
    colorClass = 'text-red-500';
    borderClass = 'border-red-500';
    bgClass = 'bg-red-500/20';
  }
  
  if (theme === 'light') {
     bgClass = bgClass.replace('/10', '/30').replace('/5', '/20').replace('/20', '/40');
     if(bgClass.includes('bg-black')) bgClass = 'bg-white';
  }

  const baseContainerClass = theme === 'cyberpunk' ? 'rounded-none border-2' : 'rounded-xl border shadow-lg backdrop-blur-md';
  const textClass = theme === 'cyberpunk' ? 'font-mono uppercase tracking-wider text-xs' : 'font-sans font-medium text-sm';

  return (
    <div className={`px-4 py-3 flex items-center gap-3 min-w-[150px] ${baseContainerClass} ${borderClass} ${bgClass}`}>
      <Handle type="target" position={Position.Top} className={theme === 'cyberpunk' ? '!bg-yellow-500 !rounded-none !w-3 !h-3' : '!w-3 !h-3 !bg-blue-500'} />
      <div className={`p-2 rounded-lg ${theme === 'cyberpunk' ? 'rounded-none bg-black/50' : 'bg-white/5'}`}>
        <Icon className={colorClass} size={16} />
      </div>
      <div className={`flex items-center justify-center whitespace-pre-wrap ${colorClass} ${textClass}`}>
        {label}
      </div>
      <Handle type="source" position={Position.Bottom} className={theme === 'cyberpunk' ? '!bg-yellow-500 !rounded-none !w-3 !h-3' : '!w-3 !h-3 !bg-blue-500'} />
    </div>
  );
}
