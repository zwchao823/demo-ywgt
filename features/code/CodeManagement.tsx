import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  HelpCircle,
  RefreshCw,
  Search,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  FileText,
  Trash2,
  Workflow,
  AppWindow,
  Lightbulb,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Upload,
  Plus,
  Save,
  GripVertical
} from 'lucide-react';
import { SubsystemRow, CodeRow, DialogType } from '../../types';
import UnifiedDialog from '../../components/UnifiedDialog';
import Toast, { ToastType } from '../../components/Toast';

interface CodeManagementProps {
  subsystems: SubsystemRow[];
}

const CodeManagement = ({ subsystems }: CodeManagementProps) => {
  const [selectedSubsystem, setSelectedSubsystem] = useState<string | number>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRowIds, setSelectedRowIds] = useState<number[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showHelpPopover, setShowHelpPopover] = useState(false);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc' | null>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // 弹性布局状态
  const [treeWidth, setTreeWidth] = useState(208);
  const [isResizing, setIsResizing] = useState(false);

  const [isTreeExpanded, setIsTreeExpanded] = useState(true);

  const [toast, setToast] = useState<{ message: string; type: ToastType; isOpen: boolean }>({
    message: '',
    type: 'success',
    isOpen: false
  });

  const [savedCodes, setSavedCodes] = useState<CodeRow[]>([
    { id: 1, name: '上报方式', desc: '--', level: 0, status: '管理员', subsystemId: 1 },
    { id: 2, name: '任务类型', desc: '系统任务分类', level: 1, status: '管理员', subsystemId: 1 },
    { id: 3, name: '优先级', desc: '紧急程度', level: 2, status: '管理员', subsystemId: 1 },
  ]);

  const [localCodes, setLocalCodes] = useState<CodeRow[]>(savedCodes);

  useEffect(() => {
    setLocalCodes(savedCodes);
  }, [savedCodes]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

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
      const newWidth = e.clientX - 256;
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

  const showToast = (message: string, type: ToastType = 'success') => {
    setToast({ message, type, isOpen: true });
  };

  const filteredData = useMemo(() => {
    let data = [...localCodes];
    if (selectedSubsystem !== 'all') {
      data = data.filter(c => c.subsystemId === Number(selectedSubsystem));
    }
    if (searchTerm) {
      data = data.filter(c => c.name.includes(searchTerm) || c.desc.includes(searchTerm));
    }

    if (sortDirection === 'asc') {
      data.sort((a, b) => a.level - b.level);
    } else if (sortDirection === 'desc') {
      data.sort((b, a) => b.level - a.level);
    }
    
    return data;
  }, [localCodes, selectedSubsystem, searchTerm, sortDirection]);

  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage, pageSize]);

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
      setLocalCodes(savedCodes);
      setSortDirection(null);
      showToast('代码列表已刷新');
    }, 600);
  };

  const handleAdd = () => {
    if (selectedSubsystem === 'all') {
        showToast('请先选择一个子系统', 'warning');
        return;
    }
    const newId = Date.now();
    const newRow: CodeRow = {
        id: newId,
        name: '',
        desc: '',
        level: 0,
        status: '管理员',
        subsystemId: Number(selectedSubsystem)
    };
    setLocalCodes([newRow, ...localCodes]);
    setCurrentPage(1);
    showToast('已新增空白行', 'info');
  };

  const handleChange = (id: number, field: keyof CodeRow, value: string | number) => {
      setLocalCodes(prev => prev.map(row => row.id === id ? { ...row, [field]: value } : row));
  };

  const handleSave = () => {
      const hasEmptyName = localCodes.some(c => !c.name.trim());
      if (hasEmptyName) {
        showToast('代码名称不能为空', 'error');
        return;
      }
      setSavedCodes(localCodes);
      showToast('保存成功');
  };

  const handleDelete = () => {
      if (selectedRowIds.length === 0) return;
      setDialogConfig({
          isOpen: true,
          type: 'delete',
          title: '删除确认',
          content: `确定要删除选中的 ${selectedRowIds.length} 条代码数据吗？`,
          onConfirm: () => {
              const remaining = localCodes.filter(c => !selectedRowIds.includes(c.id));
              setLocalCodes(remaining);
              setSavedCodes(remaining);
              setSelectedRowIds([]);
              setDialogConfig(prev => ({ ...prev, isOpen: false }));
              showToast('删除成功', 'info');
          }
      });
  };

  const handleExportCSV = () => {
    const headers = ['代码ID', '代码名称', '代码说明', '当前级数', '状态'];
    const rows = localCodes.map(c => [c.id, c.name, c.desc, c.level, c.status]);
    const csvContent = "\ufeff" + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `codes_${new Date().getTime()}.csv`);
    link.click();
    URL.revokeObjectURL(url);
    showToast('数据导出成功');
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split('\n').filter(l => l.trim() !== '');
        const newData: CodeRow[] = lines.slice(1).map((line, idx) => {
          const parts = line.split(',');
          return {
            id: Date.now() + idx,
            name: parts[1] || '导入代码',
            desc: parts[2] || '--',
            level: parseInt(parts[3]) || 0,
            status: parts[4] || '管理员',
            subsystemId: selectedSubsystem === 'all' ? 1 : Number(selectedSubsystem)
          };
        });

        setLocalCodes(prev => [...newData, ...prev]);
        showToast(`成功导入 ${newData.length} 条数据`);
      } catch (error) {
        showToast('文件解析失败', 'error');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex-1 bg-white flex flex-col h-full overflow-hidden relative font-sans text-gray-700">
      <UnifiedDialog isOpen={dialogConfig.isOpen} type={dialogConfig.type} title={dialogConfig.title} content={dialogConfig.content} onConfirm={dialogConfig.onConfirm} onClose={() => setDialogConfig(prev => ({ ...prev, isOpen: false }))} />
      
      {toast.isOpen && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(prev => ({ ...prev, isOpen: false }))} 
        />
      )}

      <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleFileChange} />

      <div className="h-12 border-b border-gray-200 flex items-center justify-between px-6 bg-white shrink-0 relative z-40">
        <div className="text-lg font-bold text-gray-800 flex items-center gap-3">代码管理 <span className="text-xs font-normal text-gray-400 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-full">共 {localCodes.length} 项</span></div>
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
                    <div className="text-sm text-gray-600 leading-relaxed font-normal">注意：代码管理用于定义系统枚举值。若修改代码名称，请确保各业务子系统引用的代码编号保持一致，避免数据查询及逻辑处理异常。</div>
                </div>
              )}
          </div>
          <button onClick={handleRefresh} className="flex items-center gap-1.5 hover:text-blue-600 transition-colors font-medium">
            <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} /> 刷新数据
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div 
          className="border-r border-gray-200 bg-white flex flex-col shrink-0 overflow-y-auto"
          style={{ width: `${treeWidth}px` }}
        >
          <div className="h-10 border-b border-gray-100 flex items-center px-4 text-gray-400 text-xs font-bold uppercase tracking-wider whitespace-nowrap">代码层级选择</div>
          <div className="flex-1 overflow-y-auto py-2 custom-scrollbar">
            <div className="px-2">
              <div 
                className="flex items-center gap-2 py-2 px-3 text-base text-gray-700 cursor-pointer rounded hover:bg-blue-50 transition-colors group"
                onClick={() => setIsTreeExpanded(!isTreeExpanded)}
              >
                <div className="w-5 flex justify-center text-gray-400 group-hover:text-blue-500 transition-transform duration-200">
                    {isTreeExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </div>
                <FolderOpen size={18} className="text-[#fbbf24] fill-[#fbbf24]/20" />
                <span className={`ml-1 font-bold whitespace-nowrap ${selectedSubsystem === 'all' ? 'text-blue-600' : ''}`} onClick={(e) => { e.stopPropagation(); setSelectedSubsystem('all'); }}>所有子系统</span>
              </div>
              
              {isTreeExpanded && (
                <div className="pl-5 mt-0.5 space-y-0.5 animate-in fade-in slide-in-from-top-1 duration-200">
                    {subsystems.map(sub => (
                    <div 
                        key={sub.id} 
                        className={`flex items-center gap-2.5 py-2 px-3 text-base cursor-pointer rounded transition-colors border-l-2 ${selectedSubsystem === sub.id ? 'bg-blue-50 text-blue-600 font-bold border-blue-500' : 'text-gray-600 hover:bg-gray-50 border-transparent'}`} 
                        onClick={() => setSelectedSubsystem(sub.id)}
                    >
                        <FileText size={16} className={selectedSubsystem === sub.id ? 'text-blue-400' : 'text-gray-400'} />
                        <span className="truncate">{sub.name}</span>
                    </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
            {/* 拖拽手柄 */}
            <div 
              onMouseDown={() => setIsResizing(true)}
              className={`absolute left-0 top-0 bottom-0 w-[6px] -ml-[3px] z-[50] cursor-col-resize flex items-center justify-center group transition-colors ${isResizing ? 'bg-blue-400/20' : 'hover:bg-blue-400/10'}`}
            >
                <div className={`w-1.5 h-12 rounded-full flex items-center justify-center transition-colors ${isResizing ? 'bg-blue-500 shadow-md' : 'bg-gray-100 border border-gray-200 group-hover:bg-blue-400 group-hover:text-white'}`}>
                    <GripVertical size={12} className={isResizing ? 'text-white' : 'text-gray-300 group-hover:text-white'} />
                </div>
            </div>
          
          <div className="p-3 border-b border-gray-200 flex items-center justify-between gap-4 shrink-0 shadow-sm">
            <div className="flex items-center gap-2 flex-wrap">
              <button onClick={handleAdd} className="bg-[#3b82f6] hover:bg-blue-600 text-white px-2.5 py-1 rounded-sm text-base font-medium transition-colors flex items-center gap-1.5 shadow-sm whitespace-nowrap"><Plus size={16}/> 新增代码</button>
              <button onClick={handleSave} className="bg-white border border-[#3b82f6] text-[#3b82f6] hover:bg-blue-50 px-2.5 py-1 rounded-sm text-base font-medium transition-colors flex items-center gap-1.5 shadow-sm whitespace-nowrap"><Save size={16}/> 保存代码</button>
              <button onClick={handleImportClick} className="bg-white border border-gray-300 text-gray-600 hover:bg-gray-50 px-2.5 py-1 rounded-sm text-base font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap"><Upload size={16}/> 脚本导入</button>
              <button onClick={handleExportCSV} className="bg-white border border-gray-300 text-gray-600 hover:bg-gray-50 px-2.5 py-1 rounded-sm text-base font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap"><Download size={16}/> 脚本导出</button>
              <button onClick={handleDelete} className={`px-2.5 py-1 rounded-sm text-base font-medium transition-colors whitespace-nowrap border flex items-center gap-1.5 ${selectedRowIds.length > 0 ? 'bg-white border-red-500 text-red-500 hover:bg-red-50 shadow-sm' : 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'}`} disabled={selectedRowIds.length === 0}><Trash2 size={16}/> 删除代码</button>
            </div>
            <div className="flex items-center gap-2 relative group">
              <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="搜索名称..." className="border border-gray-300 rounded-l-sm px-3 py-1 text-base w-60 focus:outline-none focus:border-blue-500 transition-all" />
              <button className="bg-[#3b82f6] text-white p-1.5 rounded-r-sm hover:bg-blue-600 shadow-sm border border-[#3b82f6] border-l-0 flex items-center justify-center"><Search size={18} /></button>
            </div>
          </div>

          <div className="flex-1 overflow-auto custom-scrollbar">
            <table className="w-full text-left text-base border-collapse">
              <thead className="bg-[#f8fafc] text-gray-600 sticky top-0 z-10 border-b border-gray-200 shadow-sm">
                <tr>
                  <th className="p-3 w-10 text-center"><input type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600" checked={selectedRowIds.length === paginatedData.length && paginatedData.length > 0} onChange={(e) => {
                    if (e.target.checked) setSelectedRowIds(paginatedData.map(d => d.id));
                    else setSelectedRowIds([]);
                  }} /></th>
                  <th className="p-3 w-16 text-center font-bold">序</th>
                  <th className="p-3 font-bold">代码名称</th>
                  <th className="p-3 font-bold">代码说明</th>
                  <th className={`p-3 w-32 text-center cursor-pointer select-none transition-colors whitespace-nowrap ${sortDirection !== null ? 'text-blue-600 bg-blue-50/50' : 'hover:bg-gray-100'}`} onClick={handleToggleSort}>
                    <div className="flex items-center justify-center gap-1.5">
                      级数
                      {sortDirection === 'asc' && <ArrowUp size={14} />}
                      {sortDirection === 'desc' && <ArrowDown size={14} />}
                      {sortDirection === null && <ArrowUpDown size={14} className="opacity-40" />}
                    </div>
                  </th>
                  <th className="p-3 w-20 text-center font-bold">状态</th>
                  <th className="p-3 w-28 text-center font-bold">操作</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((row, index) => {
                  const original = savedCodes.find(s => s.id === row.id);
                  const isDirty = !original || row.name !== original.name || row.desc !== original.desc;
                  const globalIndex = (currentPage - 1) * pageSize + index + 1;

                  return (
                    <tr key={row.id} className={`group hover:bg-blue-50/40 transition-colors ${isDirty ? 'bg-[#fffbeb] shadow-[inset_4px_0_0_0_#f59e0b]' : ''} ${selectedRowIds.includes(row.id) ? 'bg-blue-50' : ''}`}>
                        <td className="p-2 border-b border-gray-100 text-center"><input type="checkbox" className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600" checked={selectedRowIds.includes(row.id)} onChange={() => {
                             setSelectedRowIds(prev => prev.includes(row.id) ? prev.filter(i => i !== row.id) : [...prev, row.id]);
                        }} /></td>
                        <td className="p-2 border-b border-gray-100 text-center">
                             <div className="flex flex-col items-center justify-center min-h-[40px]">
                                <span className="text-gray-400 font-mono text-base">{globalIndex}</span>
                                {isDirty && <span className="mt-1 px-1.5 py-0 text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-200 rounded uppercase tracking-tighter">Mod</span>}
                            </div>
                        </td>
                        <td className="p-2 border-b border-gray-100">
                             <input type="text" value={row.name} onChange={(e) => handleChange(row.id, 'name', e.target.value)} className={`w-full bg-transparent px-1.5 py-1.5 outline-none rounded focus:bg-white focus:ring-1 focus:ring-blue-100 ${row.name !== original?.name ? 'text-amber-600 font-bold' : 'text-gray-800'}`} />
                        </td>
                        <td className="p-2 border-b border-gray-100">
                             <input type="text" value={row.desc} onChange={(e) => handleChange(row.id, 'desc', e.target.value)} className={`w-full bg-transparent px-1.5 py-1.5 outline-none rounded focus:bg-white focus:ring-1 focus:ring-blue-100 ${row.desc !== original?.desc ? 'text-amber-600 font-bold' : 'text-gray-600'}`} />
                        </td>
                        <td className={`p-2 border-b border-gray-100 text-center transition-colors font-mono ${sortDirection !== null ? 'bg-blue-50/30' : ''}`}>{row.level}</td>
                        <td className="p-2 border-b border-gray-100 text-center"><span className="text-red-500 font-bold">{row.status}</span></td>
                        <td className="p-2 border-b border-gray-100 text-center">
                            <div className="flex items-center justify-center gap-2">
                                <button title="查看结构" className="text-blue-600 hover:bg-blue-100 p-1 rounded transition-colors flex items-center justify-center"><Workflow size={18} /></button>
                                <button title="管理子项" className="text-blue-600 hover:bg-blue-100 p-1 rounded transition-colors flex items-center justify-center"><AppWindow size={18} /></button>
                            </div>
                        </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="h-12 border-t border-gray-200 flex items-center justify-end px-6 gap-2 text-sm text-gray-600 shrink-0 bg-white shadow-sm">
            <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="w-8 h-8 border border-gray-200 rounded hover:bg-gray-50 flex items-center justify-center text-gray-500 disabled:opacity-30 transition-colors">&lt;</button>
            {Array.from({ length: Math.min(5, totalPages || 1) }).map((_, idx) => {
                const pageNum = idx + 1;
                return (
                    <button key={pageNum} onClick={() => setCurrentPage(pageNum)} className={`w-8 h-8 border rounded flex items-center justify-center font-bold transition-all ${currentPage === pageNum ? 'border-blue-600 bg-blue-600 text-white shadow-md' : 'border-gray-200 hover:bg-blue-50 text-gray-600'}`}>{pageNum}</button>
                )
             })}
             {totalPages > 5 && <span className="px-1 text-gray-300">...</span>}
            <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages || totalPages === 0} className="w-8 h-8 border border-gray-200 rounded hover:bg-gray-50 flex items-center justify-center text-gray-500 disabled:opacity-30 transition-colors">&gt;</button>
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }} className="border border-gray-200 rounded h-8 px-2 ml-2 outline-none bg-white text-gray-700 hover:border-gray-400 transition-colors shadow-sm">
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

export default CodeManagement;