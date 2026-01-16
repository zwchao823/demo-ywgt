import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
  ChevronDown, 
  ChevronRight,
  Folder,
  X,
  Home
} from 'lucide-react';
import { ModuleRow, TreeNode } from '../../types';

interface ParentModuleSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (id: number, name: string) => void;
  modules: ModuleRow[];
}

const ParentModuleSelector = ({ isOpen, onClose, onSelect, modules }: ParentModuleSelectorProps) => {
  const [expandedIds, setExpandedIds] = useState<number[]>([0]); // 0 for root

  const treeData = useMemo(() => {
     const buildNodes = (parentId?: number): TreeNode[] => {
       return modules
         .filter(m => m.parentId === parentId)
         .sort((a, b) => b.sort - a.sort)
         .map(m => ({
           id: m.id.toString(),
           label: m.name,
           isOpen: false,
           children: buildNodes(m.id)
         }));
     };
     return [{ 
        id: '0', 
        label: '根节点', 
        children: buildNodes(undefined),
        isOpen: true 
     }];
  }, [modules]);

  if (!isOpen) return null;

  const toggleExpand = (id: number) => {
    setExpandedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const renderTree = (nodes: TreeNode[], level = 0) => {
    return nodes.map(node => {
        const nodeId = Number(node.id);
        const isExpanded = expandedIds.includes(nodeId);
        const hasChildren = node.children && node.children.length > 0;

        return (
            <div key={node.id} className="w-full">
                <div 
                    className="flex items-center py-3 px-4 hover:bg-blue-50 cursor-pointer text-gray-700 text-base select-none transition-colors group border-l-2 border-transparent hover:border-blue-400"
                    style={{ paddingLeft: `${level * 28 + 16}px` }}
                    onClick={() => onSelect(nodeId, node.label)}
                >
                   {/* 展开收起控制 */}
                   <div 
                     className="w-6 h-6 flex items-center justify-center mr-2 shrink-0"
                     onClick={(e) => {
                        if (hasChildren) {
                            e.stopPropagation();
                            toggleExpand(nodeId);
                        }
                     }}
                   >
                     {hasChildren ? (
                        <span className="text-gray-400 group-hover:text-blue-500 transition-transform duration-200">
                             {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        </span>
                     ) : (
                        <div className="w-1 h-1 rounded-full bg-gray-300" />
                     )}
                   </div>
                   
                   {/* 图标 */}
                   <div className="mr-3 shrink-0">
                    {nodeId === 0 ? (
                        <Home size={18} className="text-blue-500" />
                    ) : (
                        <Folder size={18} className={`${hasChildren ? 'text-blue-400' : 'text-gray-400'} fill-current opacity-20`} />
                    )}
                   </div>
                   
                   {/* 文字 */}
                   <span className={`truncate flex-1 ${nodeId === 0 ? 'font-bold text-blue-600' : 'font-medium'}`}>
                    {node.label}
                   </span>
                </div>
                {hasChildren && isExpanded && (
                    <div className="w-full">{renderTree(node.children || [], level + 1)}</div>
                )}
            </div>
        )
    });
  };

  const selectorContent = (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/30 backdrop-blur-sm">
        <div className="absolute inset-0" onClick={onClose} />
        
        <div className="bg-white w-[520px] shadow-2xl border border-gray-200 rounded-lg flex flex-col relative z-10 animate-in fade-in zoom-in-95 duration-200">
            {/* 头部标题增强 */}
            <div className="flex items-center justify-between px-6 py-5 bg-white border-b border-gray-100 rounded-t-lg">
                <div className="flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
                    <h3 className="text-lg font-bold text-gray-800">选择上级模块</h3>
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all p-1.5 rounded-full">
                    <X size={20} />
                </button>
            </div>

            {/* 内容区 */}
            <div className="h-[520px] overflow-y-auto custom-scrollbar bg-white">
                <div className="py-2">
                    {renderTree(treeData)}
                </div>
            </div>

            {/* 底部按钮增强 */}
            <div className="p-5 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 rounded-b-lg">
                <button onClick={onClose} className="px-6 py-2.5 bg-white border border-gray-300 text-gray-600 rounded-md hover:bg-gray-100 hover:text-gray-800 transition-colors text-base font-medium shadow-sm">取消</button>
            </div>
        </div>
    </div>
  );

  return createPortal(selectorContent, document.body);
};

export default ParentModuleSelector;