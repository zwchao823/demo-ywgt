import React, { useState, useMemo } from 'react';
import { 
  Menu,
  ChevronRight
} from 'lucide-react';
import { ModuleRow } from '../types';
import { getIcon } from '../utils/iconMap';

interface SidebarProps {
  modules: ModuleRow[];
  activeCode: string;
  onSelect: (code: string) => void;
}

const Sidebar = ({ modules, activeCode, onSelect }: SidebarProps) => {
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['5006', '50061000', '500610001000', '500610001001']);

  const moduleTree = useMemo(() => {
    const visible = modules.filter(m => !m.hidden).sort((a, b) => b.sort - a.sort);
    const map = new Map<number, ModuleRow & { children: any[] }>();
    const roots: any[] = [];
    visible.forEach(m => map.set(m.id, { ...m, children: [] }));
    visible.forEach(m => {
      if (m.parentId && map.has(m.parentId)) {
        map.get(m.parentId)!.children.push(map.get(m.id));
      } else if (!m.parentId) {
        roots.push(map.get(m.id));
      }
    });
    return roots;
  }, [modules]);

  const toggleExpand = (code: string) => {
    setExpandedMenus(prev => prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]);
  };

  const renderMenuItem = (item: any, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedMenus.includes(item.code);
    const isActive = activeCode === item.code;
    const paddingLeft = level === 0 ? '1.25rem' : `${level * 1.5 + 1.25}rem`;

    return (
      <div key={item.id}>
        <div 
          className={`
            flex items-center justify-between pr-4 py-3.5 cursor-pointer transition-colors border-l-4 select-none
            ${isActive && !hasChildren ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-transparent hover:bg-gray-100'}
            ${hasChildren && isExpanded ? 'text-blue-600 font-bold' : 'text-gray-700'}
          `}
          style={{ paddingLeft }}
          onClick={(e) => {
             e.stopPropagation();
             if (hasChildren) {
                toggleExpand(item.code);
             } else {
                onSelect(item.code);
             }
          }}
        >
          <div className="flex items-center gap-3.5">
            <span className={`${hasChildren && isExpanded ? 'bg-blue-600 text-white p-1 rounded-md' : (level === 0 ? 'text-gray-400' : 'text-transparent w-1')}`}>
              {level === 0 ? getIcon(item.iconName) : (item.iconName ? getIcon(item.iconName) : <span className="w-5"/>)}
            </span>
            <span className="text-base font-medium">{item.name}</span>
          </div>
          {hasChildren && (
            <ChevronRight 
              size={16} 
              className={`transform transition-transform text-gray-400 ${isExpanded ? 'rotate-90' : ''}`} 
            />
          )}
        </div>
        {hasChildren && isExpanded && (
          <div className="bg-white border-b border-gray-100">
            {item.children.map((child: any) => renderMenuItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-full overflow-y-auto shrink-0 transition-all duration-300">
      <div className="flex-1 py-3">
        {moduleTree.map(item => renderMenuItem(item))}
      </div>
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center justify-center p-2.5 text-gray-400 hover:bg-gray-100 rounded cursor-pointer transition-colors">
           <Menu size={22} className="transform rotate-180" />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;