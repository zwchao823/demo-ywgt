
// 添加 React 导入以支持 React.ReactNode 类型定义
import React from 'react';

export interface ModuleRow {
  id: number;
  name: string;
  code: string;
  address: string;
  sort: number;
  hidden: boolean;
  disabled: boolean;
  popup: boolean;
  selected?: boolean;
  iconName?: string; // 用于映射侧边栏图标
  isSystem?: boolean; // 标识是否为系统配置项（拥有子菜单）
  parentId?: number; // 父节点ID
  
  // 新增表单字段
  menuName?: string;
  iconBgColor?: string;
  whitelist?: string;
}

export interface SubsystemRow {
  id: number;
  name: string;
  code: string;
  sort: number | string;
}

export interface CodeRow {
  id: number;
  name: string;
  desc: string;
  level: number;
  status: string;
  subsystemId?: number;
}

export interface SidebarItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  children?: SidebarItem[];
  isOpen?: boolean;
}

export interface TreeNode {
  id: string;
  label: string;
  children?: TreeNode[];
  isOpen?: boolean;
}

export interface TabItem {
  id: string;
  label: string;
  closable?: boolean;
}

export type DialogType = 'info' | 'success' | 'warning' | 'error' | 'delete' | 'confirm';
