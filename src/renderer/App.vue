<template>
  <div class="app">
    <a-layout class="layout">
      <!-- 顶部导航 -->
      <a-layout-header class="header">
        <div class="header-content">
          <h1 class="title">Electron Vue 桌面应用</h1>
          <a-space>
            <a-button type="primary" @click="showAbout">
              关于
            </a-button>
          </a-space>
        </div>
      </a-layout-header>

      <a-layout class="main-layout">
        <!-- 侧边栏 -->
        <a-layout-sider width="250" class="sider">
          <a-menu
            :selectedKeys="selectedKeys"
            mode="inline"
            theme="dark"
            @click="handleMenuClick"
            :key="currentModule"
          >
            <a-menu-item key="file-manager">
              <template #icon>
                <FolderOutlined />
              </template>
              文件管理
            </a-menu-item>
            <a-menu-item key="system-info">
              <template #icon>
                <DesktopOutlined />
              </template>
              系统信息
            </a-menu-item>
            <a-menu-item key="data-manager">
              <template #icon>
                <DatabaseOutlined />
              </template>
              数据管理
            </a-menu-item>
          </a-menu>
        </a-layout-sider>

        <!-- 主内容区 -->
        <a-layout-content class="content">
          <div class="content-wrapper" :key="currentModule">
            <!-- 调试信息 -->
            <div style="background: #f0f0f0; padding: 10px; margin-bottom: 16px; border-radius: 4px;">
              <strong>调试信息:</strong> 当前模块: {{ currentModule || '无' }} | 选中菜单: {{ selectedKeys.join(',') || '无' }} | 切换状态: {{ isMenuChanging ? '切换中' : '就绪' }}
              <br>
              <small>点击菜单项来切换模块。新系统具有更强的错误恢复能力。</small>
              <br>
              <a-space>
                <a-button size="small" @click="() => { menuState.currentModule = ''; menuState.selectedKeys = []; menuState.isChanging = false; menuState.clickCount = 0; localStorage.removeItem('app-current-module'); }">重置状态</a-button>
                <a-button size="small" @click="() => { menuState.isChanging = false; menuState.clickCount = 0; }">解锁切换</a-button>
                <a-button size="small" @click="() => { console.log('当前菜单状态:', JSON.stringify(menuState, null, 2)); }">查看状态</a-button>
              </a-space>
            </div>
            
            <!-- 文件管理模块 -->
            <FileManager v-if="currentModule === 'file-manager'" />
            
            <!-- 系统信息模块 -->
            <SystemInfo v-if="currentModule === 'system-info'" />
            
            <!-- 数据管理模块 -->
            <DataManager v-if="currentModule === 'data-manager'" />
            
            <!-- 默认欢迎页面 -->
            <div v-if="!currentModule" class="welcome">
              <a-result
                title="欢迎使用 Electron Vue 桌面应用"
                sub-title="这是一个展示 Electron 和 Vue 3 结合使用的示例应用"
              >
                <template #icon>
                  <RocketOutlined style="color: #1890ff; font-size: 64px;" />
                </template>
                <template #extra>
                  <a-space>
                    <a-button type="primary" @click="currentModule = 'file-manager'">
                      开始使用
                    </a-button>
                    <a-button @click="showAbout">
                      了解更多
                    </a-button>
                  </a-space>
                </template>
              </a-result>
            </div>
          </div>
        </a-layout-content>
      </a-layout>
    </a-layout>

    <!-- 关于对话框 -->
    <a-modal
      :open="aboutVisible"
      title="关于应用"
      :footer="null"
      width="600px"
      @cancel="aboutVisible = false"
    >
      <div class="about-content">
        <a-descriptions :column="1" bordered>
          <a-descriptions-item label="应用名称">Electron Vue Test</a-descriptions-item>
          <a-descriptions-item label="版本">1.0.0</a-descriptions-item>
          <a-descriptions-item label="技术栈">
            Electron + Vue 3 + Ant Design Vue + Vite
          </a-descriptions-item>
          <a-descriptions-item label="功能模块">
            <ul>
              <li>文件管理 - 浏览、读取、编辑本地文件</li>
              <li>系统信息 - 查看系统硬件和软件信息</li>
              <li>数据管理 - 本地数据存储和管理</li>
            </ul>
          </a-descriptions-item>
        </a-descriptions>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue';
import { message } from 'ant-design-vue';
import {
  FolderOutlined,
  DesktopOutlined,
  DatabaseOutlined,
  RocketOutlined
} from '@ant-design/icons-vue';
import FileManager from './components/FileManager.vue';
import SystemInfo from './components/SystemInfo.vue';
import DataManager from './components/DataManager.vue';

// 菜单状态管理 - 使用更可靠的实现
const menuState = reactive({
  currentModule: '',
  selectedKeys: [],
  isChanging: false,
  lastClickTime: 0,
  clickCount: 0
});

const aboutVisible = ref(false);

// 菜单切换的核心逻辑
const switchToModule = async (moduleKey) => {
  const now = Date.now();
  
  console.log('=== 开始菜单切换 ===');
  console.log('目标模块:', moduleKey);
  console.log('当前状态:', { ...menuState });
  
  // 防止快速重复点击
  if (menuState.isChanging) {
    console.log('菜单正在切换中，忽略请求');
    return false;
  }
  
  if (moduleKey === menuState.currentModule) {
    console.log('已经是当前模块，无需切换');
    return true;
  }
  
  // 检查点击频率
  if (now - menuState.lastClickTime < 200) {
    menuState.clickCount++;
    if (menuState.clickCount > 3) {
      console.warn('检测到异常频繁点击，暂停处理');
      return false;
    }
  } else {
    menuState.clickCount = 0;
  }
  menuState.lastClickTime = now;
  
  menuState.isChanging = true;
  
  try {
    // 步骤1: 更新菜单选中状态
    menuState.selectedKeys = [moduleKey];
    console.log('步骤1完成: 菜单选中状态已更新');
    
    // 步骤2: 等待DOM更新
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 10));
    
    // 步骤3: 更新当前模块
    menuState.currentModule = moduleKey;
    console.log('步骤2完成: 当前模块已更新');
    
    // 步骤4: 最终确认
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 10));
    
    // 验证状态
    if (menuState.currentModule !== moduleKey) {
      throw new Error('状态更新失败');
    }
    
    console.log('=== 菜单切换成功 ===');
    console.log('最终状态:', { ...menuState });
    
    // 保存状态到本地存储
    localStorage.setItem('app-current-module', moduleKey);
    
    return true;
    
  } catch (error) {
    console.error('菜单切换失败:', error);
    
    // 强制恢复状态
    menuState.currentModule = moduleKey;
    menuState.selectedKeys = [moduleKey];
    
    // 保存状态
    localStorage.setItem('app-current-module', moduleKey);
    
    return false;
    
  } finally {
    menuState.isChanging = false;
    menuState.clickCount = 0;
  }
};

// 菜单点击处理函数
const handleMenuClick = ({ key }) => {
  console.log('菜单点击:', key);
  switchToModule(key);
};

// 计算属性用于模板
const currentModule = computed(() => menuState.currentModule);
const selectedKeys = computed(() => menuState.selectedKeys);
const isMenuChanging = computed(() => menuState.isChanging);

const showAbout = () => {
  aboutVisible.value = true;
};

// 手动强制切换到指定模块（用于调试）
const forceSwitchToModule = (moduleKey) => {
  console.log('手动强制切换模块:', moduleKey);
  menuState.isChanging = false;
  menuState.clickCount = 0;
  switchToModule(moduleKey);
};

onMounted(() => {
  console.log('应用启动，初始化菜单系统...');
  console.log('window.electronAPI:', window.electronAPI);
  
  if (window.electronAPI) {
    console.log('Electron API 可用');
    message.success('应用启动成功！');
  } else {
    console.warn('Electron API 不可用，可能是在开发模式下运行');
    message.info('应用启动成功！（开发模式）');
  }
  
  // 恢复上次的菜单状态
  const savedModule = localStorage.getItem('app-current-module');
  if (savedModule && ['file-manager', 'system-info', 'data-manager'].includes(savedModule)) {
    console.log('恢复上次的菜单状态:', savedModule);
    menuState.currentModule = savedModule;
    menuState.selectedKeys = [savedModule];
  }
  
  // 添加全局错误处理
  window.addEventListener('error', (event) => {
    console.error('全局错误:', event.error);
    if (event.error && event.error.message.includes('menu')) {
      console.log('检测到菜单相关错误，尝试恢复状态');
      menuState.isChanging = false;
      menuState.clickCount = 0;
    }
  });
  
  // 添加未处理的 Promise 拒绝处理
  window.addEventListener('unhandledrejection', (event) => {
    console.error('未处理的 Promise 拒绝:', event.reason);
    menuState.isChanging = false;
    menuState.clickCount = 0;
  });
  
  // 定期检查菜单状态一致性
  const checkMenuConsistency = () => {
    if (!menuState.isChanging && menuState.currentModule) {
      const expectedKey = menuState.selectedKeys[0];
      if (expectedKey && expectedKey !== menuState.currentModule) {
        console.warn('检测到菜单状态不一致，自动修复');
        menuState.selectedKeys = [menuState.currentModule];
      }
    }
    
    // 检查是否卡在切换状态
    if (menuState.isChanging && Date.now() - menuState.lastClickTime > 5000) {
      console.warn('检测到菜单切换超时，强制解锁');
      menuState.isChanging = false;
      menuState.clickCount = 0;
    }
  };
  
  // 每3秒检查一次状态一致性
  setInterval(checkMenuConsistency, 3000);
  
  console.log('菜单系统初始化完成');
});
</script>

<style scoped>
.app {
  height: 100vh;
  overflow: hidden;
}

.layout {
  height: 100vh;
}

.header {
  background: #001529;
  padding: 0 24px;
  display: flex;
  align-items: center;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.title {
  color: white;
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.main-layout {
  height: calc(100vh - 64px);
}

.sider {
  background: #001529;
}

.content {
  background: #f0f2f5;
  padding: 24px;
  overflow-y: auto;
}

.content-wrapper {
  background: white;
  border-radius: 8px;
  padding: 24px;
  min-height: calc(100vh - 112px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.welcome {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.about-content {
  margin-top: 16px;
}

.about-content ul {
  margin: 0;
  padding-left: 20px;
}

.about-content li {
  margin-bottom: 8px;
}
</style>
