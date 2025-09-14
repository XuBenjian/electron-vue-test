<template>
  <div class="file-manager">
    <div class="header">
      <h2>文件管理器</h2>
      <a-space>
        <a-button type="primary" @click="selectDirectory">
          <FolderOpenOutlined />
          选择文件夹
        </a-button>
        <a-button @click="refreshFiles">
          <ReloadOutlined />
          刷新
        </a-button>
      </a-space>
    </div>

    <a-divider />

    <div class="content">
      <a-row :gutter="16">
        <!-- 文件列表 -->
        <a-col :span="12">
          <a-card title="文件列表" size="small">
            <div class="file-list">
              <a-spin :spinning="loading">
                <a-list
                  :data-source="files"
                  :pagination="false"
                  size="small"
                >
                  <template #renderItem="{ item }">
                    <a-list-item
                      :class="{ 'file-item': true, 'selected': selectedFile?.path === item.path }"
                      @click="selectFile(item)"
                    >
                      <template #actions>
                        <a-button
                          v-if="!item.isDirectory"
                          type="link"
                          size="small"
                          @click.stop="openFile(item)"
                        >
                          打开
                        </a-button>
                      </template>
                      <a-list-item-meta>
                        <template #title>
                          <a-space>
                            <component :is="item.isDirectory ? 'FolderOutlined' : 'FileOutlined'" />
                            {{ item.name }}
                          </a-space>
                        </template>
                        <template #description>
                          {{ item.isDirectory ? '文件夹' : '文件' }}
                        </template>
                      </a-list-item-meta>
                    </a-list-item>
                  </template>
                </a-list>
              </a-spin>
            </div>
          </a-card>
        </a-col>

        <!-- 文件内容 -->
        <a-col :span="12">
          <a-card title="文件内容" size="small">
            <div v-if="selectedFile && !selectedFile.isDirectory" class="file-content">
              <a-spin :spinning="contentLoading">
                <div class="content-header">
                  <a-space>
                    <span>文件: {{ selectedFile.name }}</span>
                    <a-tag color="blue">{{ getFileType(selectedFile.name) }}</a-tag>
                  </a-space>
                </div>
                <a-divider />
                <div class="content-body">
                  <pre v-if="fileContent" class="content-text">{{ fileContent }}</pre>
                  <a-empty v-else description="请选择一个文件" />
                </div>
              </a-spin>
            </div>
            <a-empty v-else description="请选择一个文件查看内容" />
          </a-card>
        </a-col>
      </a-row>
    </div>

    <!-- 文件编辑对话框 -->
    <a-modal
      :open="editVisible"
      title="编辑文件"
      width="800px"
      @ok="saveFile"
      @cancel="editVisible = false"
    >
      <a-textarea
        v-model="editContent"
        :rows="15"
        placeholder="请输入文件内容..."
      />
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { message } from 'ant-design-vue';
import {
  FolderOutlined,
  FileOutlined,
  FolderOpenOutlined,
  ReloadOutlined
} from '@ant-design/icons-vue';

const files = ref([]);
const selectedFile = ref(null);
const fileContent = ref('');
const loading = ref(false);
const contentLoading = ref(false);
const editVisible = ref(false);
const editContent = ref('');
const currentDirectory = ref('');

// 选择文件夹
const selectDirectory = async () => {
  try {
    if (!window.electronAPI || !window.electronAPI.file) {
      console.warn('Electron API 不可用，使用模拟文件夹选择');
      
      // 模拟文件夹选择 - 提供一些预设的常用目录
      const simulatedDirectories = [
        '/Users/' + (process.env.USER || 'User'),
        '/Users/' + (process.env.USER || 'User') + '/Desktop',
        '/Users/' + (process.env.USER || 'User') + '/Documents',
        '/Users/' + (process.env.USER || 'User') + '/Downloads',
        process.cwd() // 当前项目目录
      ];
      
      // 使用第一个可用的目录
      for (const dir of simulatedDirectories) {
        try {
          currentDirectory.value = dir;
          await loadFiles();
          message.info(`已选择模拟目录: ${dir}`);
          return;
        } catch (error) {
          console.log(`目录 ${dir} 不可用，尝试下一个...`);
          continue;
        }
      }
      
      message.warning('无法找到可用的目录');
      return;
    }
    
    console.log('使用 Electron API 选择文件夹');
    const result = await window.electronAPI.file.selectDirectory();
    console.log('文件选择结果:', result);
    
    if (result && !result.canceled && result.filePaths && result.filePaths.length > 0) {
      currentDirectory.value = result.filePaths[0];
      await loadFiles();
      message.success('文件夹选择成功');
    } else if (result && result.canceled) {
      console.log('用户取消了文件夹选择');
      message.info('已取消文件夹选择');
    } else {
      console.warn('文件选择结果异常:', result);
      message.warning('文件夹选择失败');
    }
  } catch (error) {
    console.error('选择文件夹失败:', error);
    message.error('选择文件夹失败: ' + error.message);
    
    // 出错时尝试使用模拟目录
    try {
      currentDirectory.value = '/Users/' + (process.env.USER || 'User');
      await loadFiles();
      message.info('已使用默认目录');
    } catch (fallbackError) {
      console.error('备用目录也失败:', fallbackError);
    }
  }
};

// 加载文件列表
const loadFiles = async () => {
  if (!currentDirectory.value) return;
  
  if (!window.electronAPI || !window.electronAPI.file) {
    message.warning('Electron API 不可用，无法加载文件列表');
    return;
  }
  
  loading.value = true;
  try {
    const result = await window.electronAPI.file.list(currentDirectory.value);
    if (result && result.success) {
      files.value = result.files;
    } else {
      message.error('加载文件列表失败: ' + (result?.error || '未知错误'));
    }
  } catch (error) {
    console.error('加载文件列表失败:', error);
    message.error('加载文件列表失败: ' + error.message);
  } finally {
    loading.value = false;
  }
};

// 选择文件
const selectFile = async (file) => {
  if (file.isDirectory) {
    currentDirectory.value = file.path;
    await loadFiles();
  } else {
    selectedFile.value = file;
    await loadFileContent(file);
  }
};

// 加载文件内容
const loadFileContent = async (file) => {
  if (!window.electronAPI || !window.electronAPI.file) {
    message.warning('Electron API 不可用，无法读取文件');
    fileContent.value = 'Electron API 不可用，无法读取文件内容';
    return;
  }
  
  contentLoading.value = true;
  try {
    const result = await window.electronAPI.file.read(file.path);
    if (result && result.success) {
      fileContent.value = result.data;
    } else {
      message.error('读取文件失败: ' + (result?.error || '未知错误'));
      fileContent.value = '';
    }
  } catch (error) {
    console.error('读取文件失败:', error);
    message.error('读取文件失败: ' + error.message);
    fileContent.value = '';
  } finally {
    contentLoading.value = false;
  }
};

// 打开文件
const openFile = (file) => {
  editContent.value = fileContent.value;
  editVisible.value = true;
};

// 保存文件
const saveFile = async () => {
  if (!selectedFile.value) return;
  
  if (!window.electronAPI || !window.electronAPI.file) {
    message.warning('Electron API 不可用，无法保存文件');
    return;
  }
  
  try {
    const result = await window.electronAPI.file.write(selectedFile.value.path, editContent.value);
    if (result && result.success) {
      fileContent.value = editContent.value;
      editVisible.value = false;
      message.success('文件保存成功');
    } else {
      message.error('保存文件失败: ' + (result?.error || '未知错误'));
    }
  } catch (error) {
    console.error('保存文件失败:', error);
    message.error('保存文件失败: ' + error.message);
  }
};

// 刷新文件列表
const refreshFiles = () => {
  if (currentDirectory.value) {
    loadFiles();
  } else {
    message.warning('请先选择一个文件夹');
  }
};

// 获取文件类型
const getFileType = (filename) => {
  const ext = filename.split('.').pop()?.toLowerCase();
  const types = {
    'txt': '文本文件',
    'md': 'Markdown',
    'json': 'JSON',
    'js': 'JavaScript',
    'vue': 'Vue',
    'html': 'HTML',
    'css': 'CSS',
    'jpg': '图片',
    'png': '图片',
    'gif': '图片'
  };
  return types[ext] || '未知类型';
};

onMounted(async () => {
  console.log('FileManager 组件已挂载');
  try {
    // 默认加载用户主目录
    const platform = navigator.platform.toLowerCase();
    if (platform.includes('win')) {
      currentDirectory.value = 'C:\\Users\\' + (process.env.USERNAME || 'User');
    } else if (platform.includes('mac')) {
      currentDirectory.value = '/Users/' + (process.env.USER || 'User');
    } else {
      currentDirectory.value = process.env.HOME || '/home/' + (process.env.USER || 'user');
    }
    
    console.log('尝试加载目录:', currentDirectory.value);
    await loadFiles();
    console.log('FileManager 初始化完成');
  } catch (error) {
    console.error('FileManager 初始化失败:', error);
    // 即使失败也不阻止组件正常显示
  }
});

onUnmounted(() => {
  console.log('FileManager 组件已卸载');
  // 清理状态
  files.value = [];
  selectedFile.value = null;
  fileContent.value = '';
  loading.value = false;
  contentLoading.value = false;
  editVisible.value = false;
  editContent.value = '';
  currentDirectory.value = '';
});
</script>

<style scoped>
.file-manager {
  height: 100%;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.content {
  height: calc(100vh - 200px);
}

.file-list {
  height: 500px;
  overflow-y: auto;
}

.file-item {
  cursor: pointer;
  transition: all 0.3s;
  border-radius: 4px;
  margin-bottom: 4px;
}

.file-item:hover {
  background-color: #f5f5f5;
}

.file-item.selected {
  background-color: #e6f7ff;
  border-color: #91d5ff;
}

.file-content {
  height: 500px;
}

.content-header {
  margin-bottom: 16px;
}

.content-body {
  height: 400px;
  overflow-y: auto;
}

.content-text {
  white-space: pre-wrap;
  word-break: break-word;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 12px;
  line-height: 1.5;
  background-color: #f8f8f8;
  padding: 12px;
  border-radius: 4px;
  border: 1px solid #d9d9d9;
}
</style>
