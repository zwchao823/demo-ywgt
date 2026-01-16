import React from 'react';
import { 
  Bell, 
  Grid, 
  ChevronDown
} from 'lucide-react';

const Header = () => {
  return (
    <header className="h-16 bg-[#3b82f6] text-white flex items-center justify-between px-6 z-30 relative select-none shrink-0">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight">城市运行一网统管</h1>
      </div>

      <div className="flex items-center gap-6 shrink-0">
        <button className="hover:bg-white/10 p-2 rounded-full transition-colors"><Bell size={20} /></button>
        <button className="hover:bg-white/10 p-2 rounded-full transition-colors"><Grid size={20} /></button>
        <div className="flex items-center gap-3 cursor-pointer hover:bg-white/10 py-1.5 px-3 rounded-md transition-colors">
          <div className="w-9 h-9 rounded-full bg-[#10b981] flex items-center justify-center text-sm font-bold border-2 border-white/30 shadow-sm">
            理员
          </div>
          <span className="text-base font-medium">管理员</span>
          <ChevronDown size={16} />
        </div>
      </div>
    </header>
  );
};

export default Header;