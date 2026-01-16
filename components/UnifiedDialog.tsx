import React from 'react';
import { createPortal } from 'react-dom';
import { 
  HelpCircle, 
  X, 
  CheckCircle, 
  Info, 
  XCircle 
} from 'lucide-react';
import { DialogType } from '../types';

interface UnifiedDialogProps {
  isOpen: boolean;
  type?: DialogType;
  title: string;
  content: React.ReactNode;
  onConfirm: () => void;
  onClose: () => void;
  confirmText?: string;
  cancelText?: string;
}

const UnifiedDialog = ({ 
  isOpen, 
  type = 'info', 
  title, 
  content, 
  onConfirm, 
  onClose,
  confirmText = '确定',
  cancelText = '取消'
}: UnifiedDialogProps) => {
  if (!isOpen) return null;

  // Icon & Color Mapping
  const getIcon = () => {
    switch (type) {
      case 'delete':
      case 'warning':
      case 'confirm':
        return <HelpCircle size={22} className="text-[#f97316] fill-[#f97316] text-white" />;
      case 'error':
        return <XCircle size={22} className="text-red-500" />;
      case 'success':
        return <CheckCircle size={22} className="text-green-500" />;
      case 'info':
      default:
        return <Info size={22} className="text-blue-500" />;
    }
  };

  const IconDisplay = () => {
    if (type === 'delete' || type === 'confirm' || type === 'warning') {
        return (
            <div className="w-6 h-6 rounded-full bg-[#f97316] flex items-center justify-center shrink-0">
                <span className="text-white font-bold text-sm">?</span>
            </div>
        )
    }
    return <div className="mt-0.5">{getIcon()}</div>
  }

  const dialogContent = (
    <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
      <div className="bg-white w-[420px] shadow-lg rounded-sm flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-4 pb-2">
          <h3 className="text-base font-normal text-gray-800">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-6 flex items-start gap-3">
          <IconDisplay />
          <div className="text-sm text-gray-600 leading-relaxed mt-0.5">
            {content}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex items-center justify-end gap-3">
           <button 
            onClick={onConfirm}
            className="px-6 py-1.5 bg-[#3b82f6] hover:bg-blue-600 text-white text-sm rounded-sm transition-colors shadow-sm"
          >
            {confirmText}
          </button>
          <button 
            onClick={onClose}
            className="px-6 py-1.5 bg-white border border-[#3b82f6] text-[#3b82f6] hover:bg-blue-50 text-sm rounded-sm transition-colors"
          >
            {cancelText}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(dialogContent, document.body);
};

export default UnifiedDialog;