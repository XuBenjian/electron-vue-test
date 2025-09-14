<template>
  <div class="data-manager">
    <div class="header">
      <h2>数据管理</h2>
      <a-space>
        <a-button type="primary" @click="showAddModal">
          <PlusOutlined />
          添加数据
        </a-button>
        <a-button @click="loadData">
          <ReloadOutlined />
          刷新
        </a-button>
        <a-button @click="exportData">
          <DownloadOutlined />
          导出数据
        </a-button>
        <a-button @click="importData">
          <UploadOutlined />
          导入数据
        </a-button>
      </a-space>
    </div>

    <a-divider />

    <div class="content">
      <!-- 搜索和筛选 -->
      <div class="search-bar">
        <a-row :gutter="16">
          <a-col :span="8">
            <a-input
              v-model="searchText"
              placeholder="搜索数据..."
              @input="handleSearch"
            >
              <template #prefix>
                <SearchOutlined />
              </template>
            </a-input>
          </a-col>
          <a-col :span="6">
            <a-select
              v-model="filterCategory"
              placeholder="选择分类"
              style="width: 100%"
              @change="handleFilter"
            >
              <a-select-option value="">全部分类</a-select-option>
              <a-select-option value="personal">个人信息</a-select-option>
              <a-select-option value="work">工作相关</a-select-option>
              <a-select-option value="study">学习笔记</a-select-option>
              <a-select-option value="other">其他</a-select-option>
            </a-select>
          </a-col>
          <a-col :span="6">
            <a-select
              v-model="sortField"
              placeholder="排序字段"
              style="width: 100%"
              @change="handleSort"
            >
              <a-select-option value="name">按名称</a-select-option>
              <a-select-option value="category">按分类</a-select-option>
              <a-select-option value="createTime">按创建时间</a-select-option>
              <a-select-option value="updateTime">按更新时间</a-select-option>
            </a-select>
          </a-col>
          <a-col :span="4">
            <a-button @click="clearFilters">
              <ClearOutlined />
              清除筛选
            </a-button>
          </a-col>
        </a-row>
      </div>

      <!-- 数据列表 -->
      <div class="data-list">
        <a-table
          :columns="columns"
          :data-source="filteredData"
          :pagination="pagination"
          :loading="loading"
          row-key="id"
          size="small"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'category'">
              <a-tag :color="getCategoryColor(record.category)">
                {{ getCategoryName(record.category) }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'status'">
              <a-tag :color="record.status === 'active' ? 'green' : 'red'">
                {{ record.status === 'active' ? '活跃' : '已归档' }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'createTime'">
              {{ formatDate(record.createTime) }}
            </template>
            <template v-else-if="column.key === 'updateTime'">
              {{ formatDate(record.updateTime) }}
            </template>
            <template v-else-if="column.key === 'actions'">
              <a-space>
                <a-button type="link" size="small" @click="editData(record)">
                  <EditOutlined />
                  编辑
                </a-button>
                <a-button type="link" size="small" @click="viewData(record)">
                  <EyeOutlined />
                  查看
                </a-button>
                <a-button type="link" size="small" danger @click="deleteData(record)">
                  <DeleteOutlined />
                  删除
                </a-button>
              </a-space>
            </template>
          </template>
        </a-table>
      </div>
    </div>

    <!-- 添加/编辑数据对话框 -->
    <a-modal
      :open="modalVisible"
      :title="isEdit ? '编辑数据' : '添加数据'"
      width="600px"
      @ok="handleSave"
      @cancel="handleCancel"
    >
      <a-form
        :model="formData"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 18 }"
      >
        <a-form-item label="名称" required>
          <a-input v-model="formData.name" placeholder="请输入名称" />
        </a-form-item>
        <a-form-item label="分类" required>
          <a-select v-model="formData.category" placeholder="请选择分类">
            <a-select-option value="personal">个人信息</a-select-option>
            <a-select-option value="work">工作相关</a-select-option>
            <a-select-option value="study">学习笔记</a-select-option>
            <a-select-option value="other">其他</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="描述">
          <a-textarea v-model="formData.description" :rows="3" placeholder="请输入描述" />
        </a-form-item>
        <a-form-item label="内容">
          <a-textarea v-model="formData.content" :rows="5" placeholder="请输入内容" />
        </a-form-item>
        <a-form-item label="状态">
          <a-radio-group v-model="formData.status">
            <a-radio value="active">活跃</a-radio>
            <a-radio value="archived">已归档</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 查看数据对话框 -->
    <a-modal
      :open="viewVisible"
      title="查看数据"
      width="800px"
      :footer="null"
      @cancel="viewVisible = false"
    >
      <a-descriptions :column="1" bordered>
        <a-descriptions-item label="名称">{{ viewDataItem.name }}</a-descriptions-item>
        <a-descriptions-item label="分类">
          <a-tag :color="getCategoryColor(viewDataItem.category)">
            {{ getCategoryName(viewDataItem.category) }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="viewDataItem.status === 'active' ? 'green' : 'red'">
            {{ viewDataItem.status === 'active' ? '活跃' : '已归档' }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ formatDate(viewDataItem.createTime) }}</a-descriptions-item>
        <a-descriptions-item label="更新时间">{{ formatDate(viewDataItem.updateTime) }}</a-descriptions-item>
        <a-descriptions-item label="描述">{{ viewDataItem.description || '无' }}</a-descriptions-item>
        <a-descriptions-item label="内容">
          <div class="content-display">{{ viewDataItem.content || '无' }}</div>
        </a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <!-- 文件上传 -->
    <input
      ref="fileInput"
      type="file"
      accept=".json"
      style="display: none"
      @change="handleFileImport"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
import { message, Modal } from 'ant-design-vue';
import {
  PlusOutlined,
  ReloadOutlined,
  DownloadOutlined,
  UploadOutlined,
  SearchOutlined,
  ClearOutlined,
  EditOutlined,
  EyeOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue';

// 响应式数据
const loading = ref(false);
const data = ref([]);
const searchText = ref('');
const filterCategory = ref('');
const sortField = ref('createTime');
const modalVisible = ref(false);
const viewVisible = ref(false);
const isEdit = ref(false);
const viewDataItem = ref({});
const fileInput = ref(null);

// 表单数据
const formData = reactive({
  id: '',
  name: '',
  category: '',
  description: '',
  content: '',
  status: 'active'
});

// 表格列配置
const columns = [
  { title: '名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '分类', dataIndex: 'category', key: 'category', width: 120 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 150 },
  { title: '更新时间', dataIndex: 'updateTime', key: 'updateTime', width: 150 },
  { title: '操作', key: 'actions', width: 200, fixed: 'right' }
];

// 分页配置
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total) => `共 ${total} 条数据`
});

// 计算属性 - 过滤后的数据
const filteredData = computed(() => {
  let result = [...data.value];
  
  // 搜索过滤
  if (searchText.value) {
    result = result.filter(item => 
      item.name.toLowerCase().includes(searchText.value.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchText.value.toLowerCase()) ||
      item.content?.toLowerCase().includes(searchText.value.toLowerCase())
    );
  }
  
  // 分类过滤
  if (filterCategory.value) {
    result = result.filter(item => item.category === filterCategory.value);
  }
  
  // 排序
  result.sort((a, b) => {
    if (sortField.value === 'name') {
      return a.name.localeCompare(b.name);
    } else if (sortField.value === 'category') {
      return a.category.localeCompare(b.category);
    } else if (sortField.value === 'createTime') {
      return new Date(b.createTime) - new Date(a.createTime);
    } else if (sortField.value === 'updateTime') {
      return new Date(b.updateTime) - new Date(a.updateTime);
    }
    return 0;
  });
  
  pagination.total = result.length;
  return result;
});

// 加载数据
const loadData = async () => {
  loading.value = true;
  try {
    // 检查 electronAPI 是否可用
    if (!window.electronAPI || !window.electronAPI.data) {
      console.warn('Electron API 不可用，使用模拟数据');
      data.value = getMockData();
      return;
    }
    
    const result = await window.electronAPI.data.load();
    console.log('加载数据结果:', result);
    
    if (result && result.success) {
      data.value = result.data || [];
      console.log('成功加载数据:', data.value.length, '条记录');
    } else {
      // 如果没有数据，使用模拟数据
      console.log('没有找到数据，使用模拟数据');
      data.value = getMockData();
      await saveData();
    }
  } catch (error) {
    console.error('加载数据失败:', error);
    message.error('加载数据失败: ' + error.message);
    data.value = getMockData();
  } finally {
    loading.value = false;
  }
};

// 保存数据
const saveData = async () => {
  try {
    // 检查 electronAPI 是否可用
    if (!window.electronAPI || !window.electronAPI.data) {
      console.warn('Electron API 不可用，跳过保存操作');
      return;
    }
    
    const result = await window.electronAPI.data.save(data.value);
    if (result && !result.success) {
      message.error('保存数据失败: ' + result.error);
    } else {
      console.log('数据保存成功');
    }
  } catch (error) {
    console.error('保存数据失败:', error);
    message.error('保存数据失败: ' + error.message);
  }
};

// 获取模拟数据
const getMockData = () => {
  return [
    {
      id: '1',
      name: '个人简历',
      category: 'personal',
      description: '我的个人简历信息',
      content: '姓名：张三\n年龄：25\n技能：Vue.js, React, Node.js',
      status: 'active',
      createTime: '2024-01-15T10:00:00Z',
      updateTime: '2024-01-15T10:00:00Z'
    },
    {
      id: '2',
      name: '项目文档',
      category: 'work',
      description: '当前项目的技术文档',
      content: '项目名称：Electron Vue 应用\n技术栈：Electron + Vue 3 + Ant Design\n功能：文件管理、系统信息、数据管理',
      status: 'active',
      createTime: '2024-01-14T09:30:00Z',
      updateTime: '2024-01-16T14:20:00Z'
    },
    {
      id: '3',
      name: '学习笔记',
      category: 'study',
      description: 'Electron 学习笔记',
      content: 'Electron 是一个使用 Web 技术构建跨平台桌面应用的框架...',
      status: 'active',
      createTime: '2024-01-13T16:45:00Z',
      updateTime: '2024-01-13T16:45:00Z'
    },
    {
      id: '4',
      name: '会议记录',
      category: 'work',
      description: '周会记录',
      content: '会议主题：项目进度讨论\n参与人员：开发团队\n主要内容：...',
      status: 'archived',
      createTime: '2024-01-10T14:00:00Z',
      updateTime: '2024-01-10T14:00:00Z'
    }
  ];
};

// 显示添加对话框
const showAddModal = () => {
  isEdit.value = false;
  resetForm();
  modalVisible.value = true;
};

// 编辑数据
const editData = (record) => {
  isEdit.value = true;
  Object.assign(formData, record);
  modalVisible.value = true;
};

// 查看数据
const viewData = (record) => {
  viewDataItem.value = record;
  viewVisible.value = true;
};

// 删除数据
const deleteData = (record) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除 "${record.name}" 吗？`,
    onOk() {
      const index = data.value.findIndex(item => item.id === record.id);
      if (index > -1) {
        data.value.splice(index, 1);
        saveData();
        message.success('删除成功');
      }
    }
  });
};

// 保存数据
const handleSave = () => {
  if (!formData.name || !formData.category) {
    message.warning('请填写必填字段');
    return;
  }
  
  const now = new Date().toISOString();
  
  if (isEdit.value) {
    // 编辑
    const index = data.value.findIndex(item => item.id === formData.id);
    if (index > -1) {
      data.value[index] = { ...formData, updateTime: now };
    }
  } else {
    // 新增
    const newData = {
      ...formData,
      id: Date.now().toString(),
      createTime: now,
      updateTime: now
    };
    data.value.unshift(newData);
  }
  
  saveData();
  modalVisible.value = false;
  message.success(isEdit.value ? '更新成功' : '添加成功');
};

// 取消操作
const handleCancel = () => {
  modalVisible.value = false;
  resetForm();
};

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    id: '',
    name: '',
    category: '',
    description: '',
    content: '',
    status: 'active'
  });
};

// 搜索处理
const handleSearch = () => {
  pagination.current = 1;
};

// 筛选处理
const handleFilter = () => {
  pagination.current = 1;
};

// 排序处理
const handleSort = () => {
  pagination.current = 1;
};

// 清除筛选
const clearFilters = () => {
  searchText.value = '';
  filterCategory.value = '';
  sortField.value = 'createTime';
  pagination.current = 1;
};

// 导出数据
const exportData = () => {
  const exportData = {
    exportTime: new Date().toISOString(),
    total: data.value.length,
    data: data.value
  };
  
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `data-export-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  
  message.success('数据导出成功');
};

// 导入数据
const importData = () => {
  fileInput.value.click();
};

// 处理文件导入
const handleFileImport = (event) => {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const importData = JSON.parse(e.target.result);
      if (importData.data && Array.isArray(importData.data)) {
        data.value = [...data.value, ...importData.data];
        saveData();
        message.success(`成功导入 ${importData.data.length} 条数据`);
      } else {
        message.error('文件格式不正确');
      }
    } catch (error) {
      message.error('文件解析失败: ' + error.message);
    }
  };
  reader.readAsText(file);
  
  // 清空文件输入
  event.target.value = '';
};

// 获取分类名称
const getCategoryName = (category) => {
  const names = {
    personal: '个人信息',
    work: '工作相关',
    study: '学习笔记',
    other: '其他'
  };
  return names[category] || '未知';
};

// 获取分类颜色
const getCategoryColor = (category) => {
  const colors = {
    personal: 'blue',
    work: 'green',
    study: 'orange',
    other: 'purple'
  };
  return colors[category] || 'default';
};

// 格式化日期
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString('zh-CN');
};

onMounted(() => {
  console.log('DataManager 组件已挂载');
  loadData();
});

onUnmounted(() => {
  console.log('DataManager 组件已卸载');
  // 清理状态
  loading.value = false;
  modalVisible.value = false;
  viewVisible.value = false;
  editVisible.value = false;
});
</script>

<style scoped>
.data-manager {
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

.search-bar {
  margin-bottom: 16px;
  padding: 16px;
  background: #fafafa;
  border-radius: 6px;
}

.data-list {
  height: calc(100vh - 300px);
  overflow-y: auto;
}

.content-display {
  white-space: pre-wrap;
  word-break: break-word;
  background: #f8f8f8;
  padding: 12px;
  border-radius: 4px;
  border: 1px solid #d9d9d9;
  max-height: 200px;
  overflow-y: auto;
}
</style>
