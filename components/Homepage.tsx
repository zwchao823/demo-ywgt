import React from 'react';
import { Monitor } from 'lucide-react';

const Homepage = () => (
  <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 text-gray-400">
    <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mb-4">
      <Monitor size={40} className="text-gray-400" />
    </div>
    <h2 className="text-xl font-medium text-gray-500">欢迎使用城市运行一网统管</h2>
    <p className="mt-2 text-sm">请点击左侧菜单打开功能模块。</p>
  </div>
);

export default Homepage;
