import React from 'react';
import { 
  Settings, 
  Database, 
  Layout, 
  Shield, 
  Server, 
  FileText 
} from 'lucide-react';

const IconMap: Record<string, React.ReactNode> = {
  'sys-config': <Settings size={18} />,
  'backend': <Database size={16} />,
  'ui': <Layout size={16} />,
  'auth': <Shield size={16} />,
  'service': <Server size={16} />,
  'default': <FileText size={16} />
};

export const getIcon = (iconName?: string) => IconMap[iconName || 'default'] || IconMap['default'];
