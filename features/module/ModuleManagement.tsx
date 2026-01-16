import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  HelpCircle, 
  RefreshCw, 
  Search, 
  Plus, 
  Save, 
  Trash2, 
  ChevronDown, 
  FolderOpen, 
  FileText, 
  ChevronRight, 
  Eye, 
  EyeOff, 
  Edit,
  Lightbulb,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  GripVertical
} from 'lucide-react';
import { ModuleRow, TreeNode, DialogType } from '../../types';
import UnifiedDialog from '../../components/UnifiedDialog';
import Toast, { ToastType } from '../../components/Toast';
import ModuleModal from './ModuleModal';

const ModuleManagement = ({ modules, onUpdateModules }: { modules: ModuleRow[], onUpdateModules: (m: ModuleRow[]) => void }) => {
  const [localModules, setLocalModules] = useState<ModuleRow[]>(modules);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<ModuleRow | undefined>(undefined);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showHelpPopover, setShowHelpPopover] = useState(false);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc' | null>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  
  // 弹性布局状态
  const [treeWidth, setTreeWidth] = useState(208); // 默认 w-52
  const [isResizing, setIsResizing] = useState(false);
  const resizeRef = useRef<HTMLDivElement>(null);

  const [expandedIds, setExpandedIds] = useState<string[]>(['root']);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const [toast, setToast] = useState<{ message: string; type: ToastType; isOpen: boolean }>({
    message: '',
    type: 'success',
    isOpen: false
  });

  const [dialogConfig, setDialogConfig] = useState<{
    isOpen: boolean;
    type: DialogType;
    title: string;
    content: React.ReactNode;
    onConfirm: () => void;
  }>({
    isOpen: false,
    type: 'info',
    title: '',
    content: '',
    onConfirm: () => {},
  });

  // 拖拽逻辑实现
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const newWidth = e.clientX - 256; // 256 是 Sidebar 的宽度
      if (newWidth >= 160 && newWidth <= 480) {
        setTreeWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (helpRef.current && !helpRef.current.contains(event.target as Node)) {
        setShowHelpPopover(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setLocalModules(modules);
  }, [modules]);

  const showToast = (message: string, type: ToastType = 'success') => {
    setToast({ message, type, isOpen: true });
  };

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const treeData: TreeNode[] = useMemo(() => {
    const buildNodes = (parentId?: number): TreeNode[] => {
      return modules.filter(m => m.parentId === parentId).sort((a, b) => b.sort - a.sort).map(m => ({
        id: m.id.toString(), label: m.name, children: buildNodes(m.id)
      }));
    };
    return [{ id: 'root', label: '根节点', children: buildNodes(undefined) }];
  }, [modules]);

  const filteredModules = useMemo(() => {
    let result = [...localModules].filter(m => m.name.includes(searchTerm) || m.code.includes(searchTerm));
    if (sortDirection === 'asc') result.sort((a, b) => (a.sort || 0) - (b.sort || 0));
    else if (sortDirection === 'desc') result.sort((a, b) => (b.sort || 0) - (a.sort || 0));
    else result.sort((a, b) => b.id - a.id);
    return result;
  }, [localModules, searchTerm, sortDirection]);

  const totalItems = filteredModules.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const paginatedModules = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredModules.slice(start, start + pageSize);
  }, [filteredModules, currentPage, pageSize]);

  const handleToggleSort = () => {
    if (sortDirection === null) setSortDirection('asc');
    else if (sortDirection === 'asc') setSortDirection('desc');
    else setSortDirection(null);
  };

  const handleRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setLocalModules(modules);
      setSortDirection(null);
      showToast('数据已刷新');
    }, 600);
  };

  const handleLocalToggle = (id: number, field: keyof ModuleRow) => {
      setLocalModules(prev => prev.map(m => m.id === id ? { ...m, [field]: !m[field] } : m));
  };

  const handleInstantToggleHidden = (row: ModuleRow) => {
      const newHiddenState = !row.hidden;
      const updatedModules = modules.map(m => m.id === row.id ? { ...m, hidden: newHiddenState } : m);
      onUpdateModules(updatedModules);
      showToast(`已${newHiddenState ? '隐藏' : '显示'}模块`);
  };
  
  const handleInlineChange = (id: number, field: keyof ModuleRow, value: any) => {
      setLocalModules(prev => prev.map(m => m.id === id ? { ...m, [field]: value } : m));
  };
  
  const handleSaveChanges = () => {
    onUpdateModules(localModules);
    showToast('保存成功');
  };

  const handleSelectAll = (e: any) => {
    if (e.target.checked) setSelectedIds(paginatedModules.map(m => m.id));
    else setSelectedIds([]);
  };
  
  const handleSelectRow = (id: number) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  
  const handleDelete = () => {
      setDialogConfig({
        isOpen: true,
        type: 'delete',
        title: '删除提醒',
        content: '数据删除后不可恢复，确定要删除选中的模块吗？',
        onConfirm: () => {
            const newModules = localModules.filter(m => !selectedIds.includes(m.id));
            onUpdateModules(newModules);
            setSelectedIds([]);
            setDialogConfig(prev => ({ ...prev, isOpen: false }));
            showToast('已删除选中模块', 'info');
        }
      });
  };

  const handleEditClick = (module: ModuleRow) => {
    setEditingModule(module);
    setIsModalOpen(true);
  };
  
  const handleSaveModule = (data: Partial<ModuleRow>, keepOpen: boolean) => {
    const parentId = data.parentId === 0 ? undefined : data.parentId;
    if (editingModule) {
        const updatedModules = localModules.map(m => m.id === editingModule.id ? { ...m, ...data, id: m.id, code: m.code, parentId } : m);
        onUpdateModules(updatedModules);
        if (!keepOpen) { 
          setIsModalOpen(false); 
          setEditingModule(undefined); 
        }
        showToast('模块信息修改成功');
    } else {
        const newId = Math.max(...localModules.map(m => m.id), 0) + 1;
        const newModule: ModuleRow = {
            id: newId,
            name: data.name || '',
            code: 'AUTO_GEN',
            address: data.address || '',
            sort: data.sort || 0,
            hidden: !!data.hidden,
            disabled: !!data.disabled,
            popup: !!data.popup,
            iconName: data.iconName || 'default',
            parentId: parentId,
            menuName: data.menuName,
            iconBgColor: data.iconBgColor,
            whitelist: data.whitelist
        };
        onUpdateModules([newModule, ...localModules]);
        if (!keepOpen) setIsModalOpen(false);
        showToast(keepOpen ? '模块创建成功，可继续添加' : '模块创建成功');
    }
  };

  const renderTree = (nodes: TreeNode[], level = 0) => nodes.map(node => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedIds.includes(node.id);

    return (
      <div key={node.id}>
        <div 
          className="flex items-center gap-2.5 py-2 px-3 hover:bg-blue-50 cursor-pointer text-gray-700 text-base whitespace-nowrap rounded-sm transition-colors group" 
          style={{ paddingLeft: `${level * 24 + 16}px` }}
          onClick={(e) => hasChildren && toggleExpand(node.id, e)}
        >
          {hasChildren ? (
            <span className="text-gray-400 group-hover:text-blue-500 transition-transform duration-200">
              {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </span>
          ) : (
            <span className="w-4"></span>
          )}
          
          {hasChildren ? (
            <FolderOpen size={16} className="text-yellow-500 fill-yellow-500/20 group-hover:text-yellow-600" />
          ) : (
            <FileText size={16} className="text-blue-400 group-hover:text-blue-500" />
          )}
          
          <span className="ml-1 truncate font-medium">{node.label}</span>
        </div>
        {hasChildren && isExpanded && (
          <div className="animate-in fade-in slide-in-from-top-1 duration-200">
            {renderTree(node.children, level + 1)}
          </div>
        )}
      </div>
    );
  });

  return (
    <div className="flex-1 bg-white flex flex-col h-full overflow-hidden relative font-sans">
      <ModuleModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveModule} modules={localModules} moduleToEdit={editingModule} />
      <UnifiedDialog isOpen={dialogConfig.isOpen} type={dialogConfig.type} title={dialogConfig.title} content={dialogConfig.content} onConfirm={dialogConfig.onConfirm} onClose={() => setDialogConfig(prev => ({ ...prev, isOpen: false }))} />
      
      {toast.isOpen && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(prev => ({ ...prev, isOpen: false }))} 
        />
      )}

      <div className="h-12 border-b border-gray-200 flex items-center justify-between px-6 bg-white shrink-0 relative z-[40]">
        <div className="text-lg font-bold text-gray-800 flex items-center gap-3">模块管理 <span className="text-xs font-normal text-gray-400 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-full">共 {localModules.length} 个项目</span></div>
        <div className="flex items-center gap-6 text-sm text-gray-600">
          <div className="relative" ref={helpRef}>
              <button onClick={() => setShowHelpPopover(!showHelpPopover)} className={`flex items-center gap-1.5 transition-colors ${showHelpPopover ? 'text-blue-600 font-bold' : 'hover:text-blue-600'}`}>
                <HelpCircle size={16} /> 帮助中心
              </button>
              {showHelpPopover && (
                <div className="absolute right-0 top-full mt-2 w-[520px] bg-white border border-blue-400 rounded-sm shadow-xl p-5 z-[60] animate-in fade-in slide-in-from-top-1 duration-200">
                    <div className="absolute -top-[9px] right-4 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[8px] border-b-blue-400"></div>
                    <div className="absolute -top-[7px] right-4 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[8px] border-b-white"></div>
                    <div className="flex items-center gap-2 mb-3"><Lightbulb size={18} className="text-blue-600" /><span className="font-bold text-gray-800 text-sm">帮助提醒</span></div>
                    <div className="text-sm text-gray-600 leading-relaxed font-normal">注意：如果总是加相同地址模块，可能出现服务权限与模块权限不匹配，请通过'服务管理'点击一键生成进行刷新同步。</div>
                </div>
              )}
          </div>
          <button onClick={handleRefresh} className="flex items-center gap-1.5 hover:text-blue-600 transition-colors font-medium">
            <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} /> 刷新数据
          </button>
        </div>
      </div>
      
      <div className="p-3 border-b border-gray-200 bg-white flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => { setEditingModule(undefined); setIsModalOpen(true); }} className="bg-[#3b82f6] hover:bg-blue-600 text-white px-2.5 py-1 rounded-sm text-base font-medium flex items-center gap-1.5 transition-colors shadow-sm whitespace-nowrap"><Plus size={16} /> 新增模块</button>
          <button onClick={handleSaveChanges} className="bg-white border border-[#3b82f6] text-[#3b82f6] hover:bg-blue-50 px-2.5 py-1 rounded-sm text-base font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"><Save size={16} /> 保存修改</button>
          <button onClick={handleDelete} disabled={!selectedIds.length} className={`px-2.5 py-1 rounded-sm text-base font-medium flex items-center gap-1.5 border transition-colors whitespace-nowrap ${selectedIds.length ? 'bg-white border-red-500 text-red-500 hover:bg-red-50 shadow-sm' : 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'}`}><Trash2 size={16} /> 删除选中项</button>
        </div>
        <div className="flex items-center relative group">
          <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="搜索模块名称..." className="border border-gray-300 rounded-l-sm pl-3 pr-8 py-1 text-base w-64 focus:outline-none focus:border-blue-500 transition-all" />
          <button className="bg-[#3b82f6] text-white p-1.5 rounded-r-sm hover:bg-blue-600 border border-[#3b82f6] border-l-0 shadow-sm flex items-center justify-center"><Search size={18} /></button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* 动态宽度侧边栏 */}
        <div 
          className="border-r border-gray-200 overflow-y-auto py-2 bg-white custom-scrollbar shrink-0"
          style={{ width: `${treeWidth}px` }}
        >
          <div className="px-4 text-gray-400 text-xs font-bold mb-2 uppercase tracking-wider whitespace-nowrap">模块层级树</div>
          {renderTree(treeData)}
        </div>

        {/* 拖拽手柄区域 */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white relative">
            <div 
              onMouseDown={() => setIsResizing(true)}
              className={`absolute left-0 top-0 bottom-0 w-[6px] -ml-[3px] z-[50] cursor-col-resize flex items-center justify-center group transition-colors ${isResizing ? 'bg-blue-400/20' : 'hover:bg-blue-400/10'}`}
            >
                <div className={`w-1.5 h-12 rounded-full flex items-center justify-center transition-colors ${isResizing ? 'bg-blue-500 shadow-md' : 'bg-gray-100 border border-gray-200 group-hover:bg-blue-400 group-hover:text-white'}`}>
                    <GripVertical size={12} className={isResizing ? 'text-white' : 'text-gray-300 group-hover:text-white'} />
                </div>
            </div>

            <div className="flex-1 overflow-auto custom-scrollbar">
                <table className="w-full text-left text-base border-collapse">
                    <thead className="bg-[#f8fafc] text-gray-600 sticky top-0 z-10 shadow-sm border-b border-gray-200">
                        <tr>
                            <th className="p-3 w-10 text-center"><input type="checkbox" checked={selectedIds.length === paginatedModules.length && paginatedModules.length > 0} onChange={handleSelectAll} className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600"/></th>
                            <th className="p-3 w-16 text-center font-bold">序</th>
                            <th className="p-3 font-bold">模块名称</th>
                            <th className="p-3 font-bold">模块代码</th>
                            <th className="p-3 font-bold">模块地址</th>
                            <th className={`p-3 w-24 text-center cursor-pointer select-none transition-colors whitespace-nowrap ${sortDirection !== null ? 'text-blue-600 bg-blue-50/50' : 'hover:bg-gray-100'}`} onClick={handleToggleSort}>
                                <div className="flex items-center justify-center gap-1.5">
                                    排序
                                    {sortDirection === 'asc' && <ArrowUp size={14} />}
                                    {sortDirection === 'desc' && <ArrowDown size={14} />}
                                    {sortDirection === null && <ArrowUpDown size={14} className="opacity-40" />}
                                </div>
                            </th>
                            <th className="p-3 w-16 text-center font-bold">显示</th>
                            <th className="p-3 w-16 text-center font-bold">状态</th>
                            <th className="p-3 w-16 text-center font-bold">编辑</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedModules.map((row, i) => {
                            const original = modules.find(m => m.id === row.id);
                            const isDirty = original ? (row.name !== original.name || row.address !== original.address || row.disabled !== original.disabled) : true;
                            const globalIndex = (currentPage - 1) * pageSize + i + 1;

                            return (
                            <tr key={row.id} className={`group hover:bg-blue-50/40 transition-colors ${selectedIds.includes(row.id) ? 'bg-blue-50' : ''} ${isDirty ? 'bg-[#fffbeb] shadow-[inset_4px_0_0_0_#f59e0b]' : ''}`}>
                                <td className="p-2 border-b border-gray-100 text-center"><input type="checkbox" checked={selectedIds.includes(row.id)} onChange={() => handleSelectRow(row.id)} className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600"/></td>
                                <td className="p-2 border-b border-gray-100 text-center">
                                    <div className="flex flex-col items-center justify-center min-h-[36px]">
                                        <span className="text-gray-400 font-mono text-base">{globalIndex}</span>
                                        {isDirty && <span className="mt-1 px-1.5 py-0 text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-200 rounded uppercase tracking-tighter">Mod</span>}
                                    </div>
                                </td>
                                <td className="p-2 border-b border-gray-100">
                                    <div className="flex items-center gap-1.5">
                                        {row.parentId && <span className="text-gray-300 text-base">↳</span>}
                                        <input type="text" className={`w-full bg-transparent px-1.5 py-1 outline-none rounded focus:bg-white focus:ring-1 focus:ring-blue-100 ${row.name !== original?.name ? 'text-amber-600 font-bold' : 'text-gray-800'}`} value={row.name} onChange={(e) => handleInlineChange(row.id, 'name', e.target.value)}/>
                                    </div>
                                </td>
                                <td className="p-2 border-b border-gray-100 text-gray-500 font-mono text-base">{row.code}</td>
                                <td className="p-2 border-b border-gray-100">
                                     <input type="text" className={`w-full bg-transparent px-1.5 py-1 outline-none rounded focus:bg-white focus:ring-1 focus:ring-blue-100 font-mono text-base ${row.address !== original?.address ? 'text-amber-600 font-bold' : 'text-gray-500'}`} value={row.address} onChange={(e) => handleInlineChange(row.id, 'address', e.target.value)}/>
                                </td>
                                <td className={`p-2 border-b border-gray-100 text-center font-mono ${sortDirection !== null ? 'bg-blue-50/20' : ''}`}>{row.sort}</td>
                                <td className="p-2 border-b border-gray-100 text-center">
                                    <button onClick={() => handleInstantToggleHidden(row)} className="p-1 hover:bg-white rounded transition-all">
                                        {row.hidden ? <EyeOff size={16} className="text-red-400"/> : <Eye size={16} className="text-green-500"/>}
                                    </button>
                                </td>
                                <td className="p-2 border-b border-gray-100 text-center">
                                    <input type="checkbox" checked={row.disabled} onChange={() => handleLocalToggle(row.id, 'disabled')} className="w-4 h-4 rounded border-gray-300 text-blue-600"/>
                                </td>
                                <td className="p-2 border-b border-gray-100 text-center">
                                    <button onClick={() => handleEditClick(row)} className="text-blue-600 hover:bg-blue-100 p-1 rounded transition-colors"><Edit size={16}/></button>
                                </td>
                            </tr>
                        )})}
                    </tbody>
                </table>
            </div>
            
            <div className="h-12 border-t border-gray-200 flex items-center justify-end px-6 gap-2 text-sm text-gray-600 shrink-0 bg-white shadow-sm">
                <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="w-8 h-8 border border-gray-200 rounded hover:bg-gray-50 flex items-center justify-center text-gray-500 disabled:opacity-30 transition-colors">&lt;</button>
                {Array.from({ length: Math.min(5, totalPages) }).map((_, idx) => {
                    const pageNum = idx + 1;
                    return (
                        <button key={pageNum} onClick={() => setCurrentPage(pageNum)} className={`w-8 h-8 border rounded flex items-center justify-center font-medium transition-all ${currentPage === pageNum ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-200 hover:bg-blue-50 text-gray-600'}`}>{pageNum}</button>
                    )
                 })}
                 {totalPages > 5 && <span className="px-1 text-gray-300">...</span>}
                <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages || totalPages === 0} className="w-8 h-8 border border-gray-200 rounded hover:bg-gray-50 flex items-center justify-center text-gray-500 disabled:opacity-30 transition-colors">&gt;</button>
                <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }} className="border border-gray-200 rounded h-8 px-2 ml-2 outline-none text-gray-700 bg-white hover:border-gray-400 transition-colors shadow-sm">
                    <option value={10}>10/页</option>
                    <option value={15}>15/页</option>
                    <option value={20}>20/页</option>
                </select>
                <span className="ml-3 font-medium text-gray-400">共 {totalItems} 条</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ModuleManagement;