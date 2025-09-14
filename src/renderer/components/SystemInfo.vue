<template>
  <div class="system-info">
    <div class="header">
      <h2>系统信息</h2>
      <a-space>
        <a-button type="primary" @click="refreshInfo">
          <ReloadOutlined />
          刷新信息
        </a-button>
        <a-button @click="exportInfo">
          <DownloadOutlined />
          导出信息
        </a-button>
      </a-space>
    </div>

    <a-divider />

    <div class="content">
      <a-spin :spinning="loading">
        <a-row :gutter="[16, 16]">
          <!-- 基本信息 -->
          <a-col :span="24">
            <a-card title="基本信息" size="small">
              <a-descriptions :column="2" bordered>
                <a-descriptions-item label="操作系统">
                  <a-tag color="blue">{{ systemInfo.platform }}</a-tag>
                </a-descriptions-item>
                <a-descriptions-item label="架构">
                  <a-tag color="green">{{ systemInfo.arch }}</a-tag>
                </a-descriptions-item>
                <a-descriptions-item label="主机名">
                  {{ systemInfo.hostname }}
                </a-descriptions-item>
                <a-descriptions-item label="运行时间">
                  {{ formatUptime(systemInfo.uptime) }}
                </a-descriptions-item>
              </a-descriptions>
            </a-card>
          </a-col>

          <!-- 内存信息 -->
          <a-col :span="12">
            <a-card title="内存信息" size="small">
              <div class="memory-info">
                <div class="memory-item">
                  <span class="label">总内存:</span>
                  <span class="value">{{ formatBytes(systemInfo.totalMemory) }}</span>
                </div>
                <div class="memory-item">
                  <span class="label">可用内存:</span>
                  <span class="value">{{ formatBytes(systemInfo.freeMemory) }}</span>
                </div>
                <div class="memory-item">
                  <span class="label">已用内存:</span>
                  <span class="value">{{ formatBytes(systemInfo.totalMemory - systemInfo.freeMemory) }}</span>
                </div>
                <div class="memory-usage">
                  <a-progress
                    :percent="memoryUsagePercent"
                    :stroke-color="getMemoryColor(memoryUsagePercent)"
                    :show-info="true"
                  />
                </div>
              </div>
            </a-card>
          </a-col>

          <!-- CPU信息 -->
          <a-col :span="12">
            <a-card title="CPU信息" size="small">
              <div class="cpu-info">
                <div class="cpu-item">
                  <span class="label">CPU核心数:</span>
                  <span class="value">{{ systemInfo.cpuCount }}</span>
                </div>
                <div class="cpu-item">
                  <span class="label">CPU型号:</span>
                  <span class="value">{{ cpuModel }}</span>
                </div>
                <div class="cpu-item">
                  <span class="label">CPU频率:</span>
                  <span class="value">{{ cpuSpeed }}</span>
                </div>
                <div class="cpu-usage">
                  <a-progress
                    :percent="cpuUsagePercent"
                    :stroke-color="getCpuColor(cpuUsagePercent)"
                    :show-info="true"
                  />
                </div>
              </div>
            </a-card>
          </a-col>

          <!-- 软件版本 -->
          <a-col :span="24">
            <a-card title="软件版本" size="small">
              <a-descriptions :column="3" bordered>
                <a-descriptions-item label="Node.js版本">
                  <a-tag color="green">{{ systemInfo.nodeVersion }}</a-tag>
                </a-descriptions-item>
                <a-descriptions-item label="Electron版本">
                  <a-tag color="blue">{{ systemInfo.electronVersion }}</a-tag>
                </a-descriptions-item>
                <a-descriptions-item label="Chrome版本">
                  <a-tag color="orange">{{ chromeVersion }}</a-tag>
                </a-descriptions-item>
              </a-descriptions>
            </a-card>
          </a-col>

          <!-- 实时监控 -->
          <a-col :span="24">
            <a-card title="实时监控" size="small">
              <a-row :gutter="16">
                <a-col :span="12">
                  <div class="monitor-chart">
                    <h4>内存使用率</h4>
                    <a-progress
                      type="circle"
                      :percent="memoryUsagePercent"
                      :stroke-color="getMemoryColor(memoryUsagePercent)"
                    />
                  </div>
                </a-col>
                <a-col :span="12">
                  <div class="monitor-chart">
                    <h4>CPU使用率</h4>
                    <a-progress
                      type="circle"
                      :percent="cpuUsagePercent"
                      :stroke-color="getCpuColor(cpuUsagePercent)"
                    />
                  </div>
                </a-col>
              </a-row>
            </a-card>
          </a-col>
        </a-row>
      </a-spin>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { message } from 'ant-design-vue';
import { ReloadOutlined, DownloadOutlined } from '@ant-design/icons-vue';

const loading = ref(false);
const systemInfo = reactive({
  platform: '',
  arch: '',
  nodeVersion: '',
  electronVersion: '',
  totalMemory: 0,
  freeMemory: 0,
  cpuCount: 0,
  hostname: '',
  uptime: 0
});

const cpuModel = ref('未知');
const cpuSpeed = ref('未知');
const chromeVersion = ref('未知');
const memoryUsagePercent = ref(0);
const cpuUsagePercent = ref(0);

let monitorInterval = null;

// 加载系统信息
const loadSystemInfo = async () => {
  loading.value = true;
  try {
    // 检查是否有electronAPI
    if (window.electronAPI && window.electronAPI.system) {
      console.log('尝试从 Electron API 获取系统信息');
      const result = await window.electronAPI.system.getInfo();
      console.log('系统信息结果:', result);
      
      if (result) {
        Object.assign(systemInfo, result);
        
        // 计算内存使用率
        memoryUsagePercent.value = Math.round(
          ((result.totalMemory - result.freeMemory) / result.totalMemory) * 100
        );
        
        // 模拟CPU使用率
        cpuUsagePercent.value = Math.floor(Math.random() * 30) + 20;
        
        // 获取Chrome版本
        chromeVersion.value = navigator.userAgent.includes('Chrome') 
          ? navigator.userAgent.match(/Chrome\/(\d+)/)?.[1] || '未知'
          : '未知';
        
        message.success('系统信息加载成功');
      } else {
        throw new Error('获取系统信息失败');
      }
    } else {
      console.log('Electron API 不可用，使用模拟数据');
      // 模拟数据
      Object.assign(systemInfo, {
        platform: navigator.platform,
        arch: navigator.platform.includes('Mac') ? 'x64' : 'x64',
        nodeVersion: '18.20.4',
        electronVersion: '28.2.0',
        totalMemory: 8589934592, // 8GB
        freeMemory: 4294967296,  // 4GB
        cpuCount: navigator.hardwareConcurrency || 4,
        hostname: 'localhost',
        uptime: 3600
      });
      
      memoryUsagePercent.value = 50;
      cpuUsagePercent.value = 25;
      chromeVersion.value = '120';
      
      message.info('使用模拟数据（Electron API 不可用）');
    }
  } catch (error) {
    console.error('加载系统信息失败:', error);
    message.error('加载系统信息失败: ' + error.message);
    
    // 出错时也使用模拟数据
    Object.assign(systemInfo, {
      platform: navigator.platform,
      arch: navigator.platform.includes('Mac') ? 'x64' : 'x64',
      nodeVersion: '18.20.4',
      electronVersion: '28.2.0',
      totalMemory: 8589934592,
      freeMemory: 4294967296,
      cpuCount: navigator.hardwareConcurrency || 4,
      hostname: 'localhost',
      uptime: 3600
    });
    
    memoryUsagePercent.value = 50;
    cpuUsagePercent.value = 25;
    chromeVersion.value = '120';
  } finally {
    loading.value = false;
  }
};

// 刷新信息
const refreshInfo = () => {
  loadSystemInfo();
};

// 导出信息
const exportInfo = () => {
  const info = {
    ...systemInfo,
    memoryUsagePercent: memoryUsagePercent.value,
    cpuUsagePercent: cpuUsagePercent.value,
    exportTime: new Date().toISOString()
  };
  
  const blob = new Blob([JSON.stringify(info, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `system-info-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  
  message.success('系统信息已导出');
};

// 格式化字节
const formatBytes = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// 格式化运行时间
const formatUptime = (seconds) => {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (days > 0) {
    return `${days}天 ${hours}小时 ${minutes}分钟`;
  } else if (hours > 0) {
    return `${hours}小时 ${minutes}分钟`;
  } else {
    return `${minutes}分钟`;
  }
};

// 获取内存颜色
const getMemoryColor = (percent) => {
  if (percent < 50) return '#52c41a';
  if (percent < 80) return '#faad14';
  return '#ff4d4f';
};

// 获取CPU颜色
const getCpuColor = (percent) => {
  if (percent < 50) return '#52c41a';
  if (percent < 80) return '#faad14';
  return '#ff4d4f';
};

// 开始监控
const startMonitoring = () => {
  monitorInterval = setInterval(() => {
    // 模拟实时数据更新
    memoryUsagePercent.value = Math.max(0, Math.min(100, 
      memoryUsagePercent.value + (Math.random() - 0.5) * 5
    ));
    cpuUsagePercent.value = Math.max(0, Math.min(100, 
      cpuUsagePercent.value + (Math.random() - 0.5) * 10
    ));
  }, 2000);
};

// 停止监控
const stopMonitoring = () => {
  if (monitorInterval) {
    clearInterval(monitorInterval);
    monitorInterval = null;
  }
};

onMounted(() => {
  loadSystemInfo();
  startMonitoring();
});

onUnmounted(() => {
  stopMonitoring();
});
</script>

<style scoped>
.system-info {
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
  overflow-y: auto;
}

.memory-info,
.cpu-info {
  padding: 16px 0;
}

.memory-item,
.cpu-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.memory-item:last-child,
.cpu-item:last-child {
  border-bottom: none;
}

.label {
  font-weight: 500;
  color: #666;
}

.value {
  color: #1890ff;
  font-weight: 600;
}

.memory-usage,
.cpu-usage {
  margin-top: 16px;
}

.monitor-chart {
  text-align: center;
  padding: 20px;
}

.monitor-chart h4 {
  margin-bottom: 16px;
  color: #666;
}
</style>