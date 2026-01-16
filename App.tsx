import React, { useState, useRef, useEffect } from 'react';
import { X, MoreVertical, Layers, ScanLine } from 'lucide-react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ModuleManagement from './features/module/ModuleManagement';
import CodeManagement from './features/code/CodeManagement';
import SubsystemManagement from './features/subsystem/SubsystemManagement';
import Homepage from './components/Homepage';
import { ModuleRow, SubsystemRow, TabItem } from './types';

export default function App() {
  const [modules, setModules] = useState<ModuleRow[]>([
    { id: 1, name: '系统配置', code: '5006', address: 'sys/config/index', sort: 100, hidden: false, disabled: false, popup: false, iconName: 'sys-config', isSystem: true },
    { id: 2, name: '后台管理', code: '50061000', address: 'sys/backend', sort: 90, hidden: false, disabled: false, popup: false, iconName: 'backend', parentId: 1 },
    { id: 3, name: '元数据管理', code: '500610001000', address: 'sys/metadata', sort: 80, hidden: false, disabled: false, popup: false, iconName: 'default', parentId: 2 },
    { id: 4, name: '统一界面', code: '500610001001', address: 'sys/ui', sort: 70, hidden: false, disabled: false, popup: false, iconName: 'ui', parentId: 2 },
    { id: 9, name: '代码管理', code: '500610001000001', address: 'sys/code', sort: 100, hidden: false, disabled: false, popup: false, iconName: 'default', parentId: 3 },
    { id: 10, name: '子系统管理', code: '500610001000002', address: 'sys/subsystem', sort: 90, hidden: false, disabled: false, popup: false, iconName: 'default', parentId: 3 },
    { id: 5, name: '主题管理', code: '500610001001001', address: 'sys/theme', sort: 60, hidden: false, disabled: false, popup: false, iconName: 'default', parentId: 4 },
    { id: 6, name: '模块管理', code: '500610001001002', address: 'sys/module', sort: 50, hidden: false, disabled: false, popup: false, iconName: 'default', parentId: 4 },
    { id: 7, name: '模块授权', code: '500610001001003', address: 'sys/auth', sort: 40, hidden: false, disabled: false, popup: false, iconName: 'auth', parentId: 4 },
    { id: 8, name: '服务管理', code: '500610001001004', address: 'sys/service', sort: 30, hidden: false, disabled: false, popup: false, iconName: 'service', parentId: 4 },
  ]);

  const [subsystems, setSubsystems] = useState<SubsystemRow[]>([
    { id: 1, name: '一网统管', code: '01', sort: 0 },
  ]);

  const [tabs, setTabs] = useState<TabItem[]>([]);
  const [activeTabId, setActiveTabId] = useState('');
  const [isTabMenuOpen, setIsTabMenuOpen] = useState(false);
  const tabMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tabMenuRef.current && !tabMenuRef.current.contains(event.target as Node)) {
        setIsTabMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSidebarSelect = (code: string) => {
    const module = modules.find(m => m.code === code);
    if (!module) return;

    const existingTab = tabs.find(t => t.id === code);
    if (!existingTab) {
      const newTab: TabItem = { id: code, label: module.name, closable: true };
      setTabs(prev => [...prev, newTab]);
    }
    setActiveTabId(code);
  };

  const handleTabChange = (tabId: string) => setActiveTabId(tabId);

  const handleTabClose = (tabId: string) => {
    const isActive = activeTabId === tabId;
    setTabs(prevTabs => {
      const newTabs = prevTabs.filter(t => t.id !== tabId);
      if (isActive) {
        if (newTabs.length > 0) {
            const closedIndex = prevTabs.findIndex(t => t.id === tabId);
            const nextTab = prevTabs[closedIndex - 1] || prevTabs[closedIndex + 1] || newTabs[0];
            setActiveTabId(nextTab.id);
        } else {
            setActiveTabId('');
        }
      }
      return newTabs;
    });
  };

  return (
    <div className="h-screen w-screen flex flex-col font-sans bg-[#f0f2f5] text-gray-800 overflow-hidden">
      <Header />
      
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar modules={modules} activeCode={activeTabId} onSelect={handleSidebarSelect} />

        <div className="flex-1 flex flex-col overflow-hidden relative bg-white min-w-0">
            {/* 极简·秩序感标签栏 */}
            {tabs.length > 0 && (
              <div className="admin-tab-bar h-[48px] flex items-end px-4 relative shrink-0 z-40">
                 <div className="flex-1 flex items-end overflow-x-auto no-scrollbar h-full">
                    <div className="flex items-end h-full">
                        {tabs.map((tab) => {
                          const isActive = activeTabId === tab.id;
                          return (
                            <div
                                key={tab.id}
                                onClick={() => handleTabChange(tab.id)}
                                className={`
                                  admin-tab
                                  ${isActive ? 'admin-tab-active' : 'admin-tab-inactive'}
                                `}
                            >
                                <span className={`truncate select-none font-medium transition-colors`}>
                                    {tab.label}
                                </span>
                                {tab.closable && (
                                    <div 
                                      onClick={(e) => { e.stopPropagation(); handleTabClose(tab.id); }}
                                      className="tab-close-btn"
                                    >
                                      <X size={14} strokeWidth={2.5} />
                                    </div>
                                )}
                            </div>
                          );
                        })}
                    </div>
                 </div>

                 {/* 操作区 - 下拉菜单修复 */}
                 <div className="h-full flex items-center px-1 relative z-50 mb-[-1px] border-b border-gray-300" ref={tabMenuRef}>
                    <button 
                      onClick={() => setIsTabMenuOpen(!isTabMenuOpen)}
                      className={`p-1.5 rounded-sm transition-all ${isTabMenuOpen ? 'text-blue-600 bg-blue-50' : 'text-gray-400 hover:bg-gray-200 hover:text-gray-600'}`}
                    >
                      <MoreVertical size={20} />
                    </button>
                    {isTabMenuOpen && (
                      <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-200 shadow-2xl rounded-md py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200 ring-1 ring-black/5">
                        <button 
                          onClick={() => { setTabs(tabs.filter(t => t.id === activeTabId)); setIsTabMenuOpen(false); }} 
                          className="w-full text-left px-5 py-3.5 text-base text-gray-700 hover:bg-blue-50 hover:text-blue-600 flex items-center gap-3 transition-colors"
                        >
                          <Layers size={18} className="text-blue-500"/> 
                          <span>关闭其他标签</span>
                        </button>
                        <div className="h-px bg-gray-100 mx-2 my-1"></div>
                        <button 
                          onClick={() => { setTabs([]); setActiveTabId(''); setIsTabMenuOpen(false); }} 
                          className="w-full text-left px-5 py-3.5 text-base text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                        >
                          <ScanLine size={18} /> 
                          <span>关闭所有标签</span>
                        </button>
                      </div>
                    )}
                 </div>
              </div>
            )}

            {/* 内容区 */}
            <div className="flex-1 overflow-hidden relative flex flex-col bg-white">
              {activeTabId === '' && <Homepage />}
              {activeTabId === '500610001001002' && <ModuleManagement modules={modules} onUpdateModules={setModules} />}
              {activeTabId === '500610001000001' && <CodeManagement subsystems={subsystems} />}
              {activeTabId === '500610001000002' && <SubsystemManagement subsystems={subsystems} onUpdateSubsystems={setSubsystems} />}
              
              {activeTabId !== '' && !['500610001001002', '500610001000001', '500610001000002'].includes(activeTabId) && (
                  <div className="flex-1 flex flex-col items-center justify-center bg-gray-50/30">
                      <div className="w-16 h-16 bg-white border border-gray-100 rounded-lg shadow-sm flex items-center justify-center mb-4">
                         <div className="text-2xl animate-pulse">⚙️</div>
                      </div>
                      <p className="text-sm font-medium text-gray-400">模块内容正在加载</p>
                  </div>
              )}
            </div>
        </div>
      </div>
    </div>
  );
}