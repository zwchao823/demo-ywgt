import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, 
  MoreHorizontal 
} from 'lucide-react';
import { ModuleRow } from '../../types';
import ParentModuleSelector from './ParentModuleSelector';

interface ModuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<ModuleRow>, keepOpen: boolean) => void;
  modules: ModuleRow[];
  moduleToEdit?: ModuleRow;
}

const ModuleModal = ({ isOpen, onClose, onSave, modules, moduleToEdit }: ModuleModalProps) => {
  const [formData, setFormData] = useState<Partial<ModuleRow>>({
    parentId: undefined,
    name: '',
    menuName: '',
    address: '',
    sort: 0,
    disabled: false,
    popup: false,
    hidden: false,
    iconName: '',
    iconBgColor: '#60a5fa',
    whitelist: ''
  });

  const [isParentSelectorOpen, setIsParentSelectorOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (moduleToEdit) {
        setFormData({
            ...moduleToEdit,
            parentId: moduleToEdit.parentId || 0,
        });
      } else {
        setFormData({
            parentId: 0,
            name: '',
            menuName: '',
            address: '',
            sort: 0,
            disabled: false,
            popup: false,
            hidden: false,
            iconName: '',
            iconBgColor: 'blue',
            whitelist: ''
        });
      }
      setIsParentSelectorOpen(false);
    }
  }, [isOpen, moduleToEdit]);

  if (!isOpen) return null;

  const handleChange = (field: keyof ModuleRow, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveClick = (keepOpen: boolean) => {
    if (!formData.name) {
      alert('模块名称不能为空');
      return;
    }
    onSave(formData, keepOpen);
  };

  const getParentName = (id?: number) => {
      if (!id || id === 0) return '根节点';
      const m = modules.find(mod => mod.id === id);
      return m ? m.name : '根节点';
  };

  const colors = [
    { name: 'blue', class: 'bg-blue-400' },
    { name: 'cyan', class: 'bg-cyan-300' },
    { name: 'pink', class: 'bg-pink-300' },
    { name: 'lime', class: 'bg-[#a3cc78]' },
    { name: 'teal', class: 'bg-[#76b5bc]' },
    { name: 'yellow', class: 'bg-yellow-300' },
    { name: 'red', class: 'bg-red-400' },
  ];

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <ParentModuleSelector 
        isOpen={isParentSelectorOpen}
        onClose={() => setIsParentSelectorOpen(false)}
        modules={modules}
        onSelect={(id, name) => {
            handleChange('parentId', id);
            setIsParentSelectorOpen(false);
        }}
      />

      <div className="bg-white w-[860px] shadow-2xl rounded-md flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 bg-[#f8fafc] border-b border-gray-200 rounded-t-md">
          <h3 className="text-lg font-bold text-gray-800">{moduleToEdit ? '修改模块信息' : '创建新模块'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors p-1">
            <X size={24} />
          </button>
        </div>

        <div className="p-10 overflow-y-auto flex-1">
          <div className="space-y-6">
            <div className="flex items-center">
              <label className="w-40 text-right pr-6 text-base font-bold text-gray-600">上级模块：</label>
              <div className="flex-1 relative">
                <input 
                  type="text"
                  readOnly
                  className="w-full border border-gray-300 rounded-md p-3 text-base font-medium focus:outline-none focus:border-blue-500 bg-white cursor-pointer shadow-sm"
                  value={getParentName(formData.parentId)}
                  onClick={() => setIsParentSelectorOpen(true)}
                />
                <div 
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-blue-500 hover:text-blue-700"
                    onClick={() => setIsParentSelectorOpen(true)}
                >
                    <MoreHorizontal size={20} />
                </div>
              </div>
            </div>

            <div className="flex items-center">
              <label className="w-40 text-right pr-6 text-base font-bold text-gray-600">
                模块名称：<span className="text-red-500">*</span>
              </label>
              <div className="flex-1 relative">
                <input 
                  type="text" 
                  className="w-full border border-gray-300 rounded-md p-3 text-base focus:outline-none focus:border-blue-500 pr-14 shadow-sm"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  maxLength={100}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-mono">
                  {formData.name?.length || 0}/100
                </span>
              </div>
            </div>

            <div className="flex items-center">
              <label className="w-40 text-right pr-6 text-base font-bold text-gray-600">菜单名称：</label>
              <div className="flex-1 relative">
                <input 
                  type="text" 
                  className="w-full border border-gray-300 rounded-md p-3 text-base focus:outline-none focus:border-blue-500 pr-14 shadow-sm"
                  value={formData.menuName || ''}
                  onChange={(e) => handleChange('menuName', e.target.value)}
                  maxLength={100}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-mono">
                  {formData.menuName?.length || 0}/100
                </span>
              </div>
            </div>

            <div className="flex items-center">
              <label className="w-40 text-right pr-6 text-base font-bold text-gray-600">访问地址：</label>
              <div className="flex-1 relative">
                <input 
                  type="text" 
                  className="w-full border border-gray-300 rounded-md p-3 text-base focus:outline-none focus:border-blue-500 pr-14 shadow-sm font-mono"
                  value={formData.address || ''}
                  onChange={(e) => handleChange('address', e.target.value)}
                  maxLength={800}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-mono">
                  {formData.address?.length || 0}/800
                </span>
              </div>
            </div>

            <div className="flex items-center">
              <label className="w-40 text-right pr-6 text-base font-bold text-gray-600">排序指数：</label>
              <div className="flex-1">
                <input 
                  type="number" 
                  className="w-full border border-gray-300 rounded-md p-3 text-base focus:outline-none focus:border-blue-500 shadow-sm font-mono"
                  value={formData.sort}
                  onChange={(e) => handleChange('sort', Number(e.target.value))}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 ml-40">
                <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-md border border-gray-100">
                    <input 
                        type="checkbox" 
                        id="disabled_check"
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-5 w-5"
                        checked={formData.disabled}
                        onChange={(e) => handleChange('disabled', e.target.checked)}
                    />
                    <label htmlFor="disabled_check" className="text-base font-medium text-gray-700 cursor-pointer">禁用模块</label>
                </div>
                <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-md border border-gray-100">
                    <input 
                        type="checkbox" 
                        id="popup_check"
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-5 w-5"
                        checked={formData.popup}
                        onChange={(e) => handleChange('popup', e.target.checked)}
                    />
                    <label htmlFor="popup_check" className="text-base font-medium text-gray-700 cursor-pointer">弹出窗口</label>
                </div>
                <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-md border border-gray-100">
                    <input 
                        type="checkbox" 
                        id="hidden_check"
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-5 w-5"
                        checked={formData.hidden}
                        onChange={(e) => handleChange('hidden', e.target.checked)}
                    />
                    <label htmlFor="hidden_check" className="text-base font-medium text-gray-700 cursor-pointer">菜单隐藏</label>
                </div>
            </div>

            <div className="flex items-center">
              <label className="w-40 text-right pr-6 text-base font-bold text-gray-600">模块图标：</label>
              <div className="flex-1 relative">
                 <input 
                  type="text" 
                  className="w-full border border-gray-300 rounded-md p-3 text-base focus:outline-none focus:border-blue-500 bg-white shadow-sm"
                  readOnly
                  value={formData.iconName || ''}
                  placeholder="点击选择图标..."
                />
                <div className="absolute right-0 top-0 bottom-0 px-4 flex items-center justify-center border-l border-gray-300 cursor-pointer hover:bg-gray-50 transition-colors">
                    <MoreHorizontal size={20} className="text-blue-500" />
                </div>
              </div>
            </div>

            <div className="flex items-start">
              <label className="w-40 text-right pr-6 text-base font-bold text-gray-600 pt-2">图标背景：</label>
              <div className="flex-1">
                <div className="flex gap-3 mb-3">
                  {colors.map(c => (
                    <div 
                      key={c.name}
                      onClick={() => handleChange('iconBgColor', c.name)}
                      className={`
                        w-8 h-8 rounded-md cursor-pointer transition-all hover:scale-110 shadow-sm
                        ${c.class}
                        ${formData.iconBgColor === c.name ? 'ring-2 ring-offset-2 ring-blue-500 scale-110' : ''}
                      `}
                    />
                  ))}
                </div>
                <p className="text-sm text-blue-500 font-medium">配置项仅在 Aide 高级主题下生效</p>
              </div>
            </div>

            <div className="flex items-start">
              <label className="w-40 text-right pr-6 text-base font-bold text-gray-600 pt-2">授权白名单：</label>
              <div className="flex-1 space-y-3">
                <input 
                  type="text" 
                  className="w-full border border-gray-300 rounded-md p-3 text-base focus:outline-none focus:border-blue-500 shadow-sm"
                  value={formData.whitelist || ''}
                  onChange={(e) => handleChange('whitelist', e.target.value)}
                  placeholder="例如: 192.168.1.1, 10.0.0.0/24"
                />
                <p className="text-sm text-gray-400 leading-relaxed italic">
                  支持 IP、CIDR 范围或域名，多个条目请使用英文逗号隔开。
                </p>
              </div>
            </div>

          </div>
        </div>

        <div className="px-10 py-8 flex items-center justify-end gap-5 bg-white border-t border-gray-100 rounded-b-md">
          {/* 编辑模式下不显示“保存并继续新建” */}
          {!moduleToEdit && (
            <button 
                onClick={() => handleSaveClick(true)}
                className="px-8 py-3 bg-[#3b82f6] hover:bg-blue-600 text-white text-base font-bold rounded-md transition-all shadow-lg active:scale-95"
            >
                保存并继续新建
            </button>
          )}
          <button 
            onClick={() => handleSaveClick(false)}
            className="px-8 py-3 bg-white border border-[#3b82f6] text-[#3b82f6] hover:bg-blue-50 text-base font-bold rounded-md transition-all shadow-md active:scale-95"
          >
            {moduleToEdit ? '保存修改' : '保存并退出'}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default ModuleModal;