// 文件相关类型
export interface FileItem {
  name: string;
  isDirectory: boolean;
  path: string;
}

export interface FileResult {
  success: boolean;
  data?: string;
  error?: string;
}

export interface FileListResult {
  success: boolean;
  files?: FileItem[];
  error?: string;
}

// 系统信息类型
export interface SystemInfo {
  platform: string;
  arch: string;
  nodeVersion: string;
  electronVersion: string;
  totalMemory: number;
  freeMemory: number;
  cpuCount: number;
  hostname: string;
  uptime: number;
}

// 数据管理类型
export interface DataItem {
  id: string;
  name: string;
  category: 'personal' | 'work' | 'study' | 'other';
  description: string;
  content: string;
  status: 'active' | 'archived';
  createTime: string;
  updateTime: string;
}

export interface DataResult {
  success: boolean;
  data?: DataItem[];
  error?: string;
}

// Electron API 类型
export interface ElectronAPI {
  file: {
    read: (filePath: string) => Promise<FileResult>;
    write: (filePath: string, content: string) => Promise<FileResult>;
    list: (dirPath: string) => Promise<FileListResult>;
    select: () => Promise<{ canceled: boolean; filePaths: string[] }>;
    selectDirectory: () => Promise<{ canceled: boolean; filePaths: string[] }>;
  };
  system: {
    getInfo: () => Promise<SystemInfo>;
  };
  data: {
    save: (data: DataItem[]) => Promise<FileResult>;
    load: () => Promise<DataResult>;
  };
  openExternal: (url: string) => Promise<void>;
}

// 全局类型声明
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
