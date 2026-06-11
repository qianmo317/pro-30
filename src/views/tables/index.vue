<template>
  <div class="page-container">
    <div class="card">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-select
            v-model="filters.database"
            placeholder="选择数据库"
            clearable
            style="width: 160px"
            class="mr-8"
          >
            <el-option v-for="db in databases" :key="db" :label="db" :value="db" />
          </el-select>
          <el-input
            v-model="filters.keyword"
            placeholder="搜索表名或描述"
            clearable
            style="width: 260px"
            @keyup.enter="loadData"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-button type="primary" @click="loadData" class="ml-8">
            <el-icon><Search /></el-icon>查询
          </el-button>
        </div>
        <div>
          <el-button>
            <el-icon><Download /></el-icon>导出
          </el-button>
          <el-button type="primary">
            <el-icon><Plus /></el-icon>新建数据表
          </el-button>
        </div>
      </div>

      <el-table :data="tableList" v-loading="loading" stripe @row-click="goDetail">
        <el-table-column prop="name" label="表名" min-width="180">
          <template #default="{ row }">
            <div class="table-name-cell">
              <el-icon class="table-icon" color="#1890ff"><Grid /></el-icon>
              <div>
                <div class="table-name link-text" @click.stop="goDetail(row)">{{ row.name }}</div>
                <div class="table-db">{{ row.database }}.{{ row.schema }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="220" show-overflow-tooltip />
        <el-table-column prop="owner" label="负责人" width="100">
          <template #default="{ row }">
            <el-tag size="small" type="info" effect="plain">{{ row.owner }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rows" label="数据量" width="110" align="right">
          <template #default="{ row }">{{ formatNumber(row.rows) }}</template>
        </el-table-column>
        <el-table-column prop="size" label="大小" width="100" align="right" />
        <el-table-column prop="tags" label="标签" width="200">
          <template #default="{ row }">
            <el-tag
              v-for="tag in row.tags"
              :key="tag"
              size="small"
              style="margin-right: 4px"
              effect="light"
            >
              {{ tag }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <span class="status-badge" :class="statusMap[row.status].class">
              {{ statusMap[row.status].text }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间" width="170" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="goDetail(row)">详情</el-button>
            <el-button link type="primary" size="small" @click.stop="goLineage(row)">血缘</el-button>
            <el-button link type="primary" size="small" @click.stop="editTable(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="loadData"
          @current-change="loadData"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search, Download, Plus, Grid } from '@element-plus/icons-vue'
import { tableApi } from '@/api'
import type { TableInfo } from '@/types'

const router = useRouter()
const loading = ref(false)
const databases = ref<string[]>([])
const tableList = ref<TableInfo[]>([])

const filters = reactive({
  database: '',
  keyword: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const statusMap: Record<string, { text: string; class: string }> = {
  active: { text: '正常', class: 'success' },
  inactive: { text: '停用', class: 'warning' },
  archived: { text: '已归档', class: 'info' }
}

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num.toString()
}

async function loadData() {
  loading.value = true
  try {
    const res = await tableApi.getList({
      ...filters,
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    tableList.value = res.list
    pagination.total = res.total
  } finally {
    loading.value = false
  }
}

function goDetail(row: TableInfo) {
  router.push(`/tables/${row.id}`)
}

function goLineage(row: TableInfo) {
  router.push({ path: '/lineage', query: { table: row.name } })
}

function editTable(row: TableInfo) {
  ElMessage.info(`编辑表 ${row.name} 功能开发中`)
}

onMounted(async () => {
  try {
    databases.value = await tableApi.getDatabases()
    loadData()
  } catch (e) {
    console.error(e)
    ElMessage.error('加载数据表列表失败')
  }
})
</script>

<style lang="scss" scoped>
.toolbar-left {
  display: flex;
  align-items: center;
}

.ml-8 {
  margin-left: 8px;
}

.table-name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.table-icon {
  font-size: 28px;
}

.table-name {
  font-size: 14px;
  font-weight: 500;
  color: $text-primary;
}

.table-db {
  font-size: 12px;
  color: $text-secondary;
  margin-top: 2px;
}

.link-text {
  color: $primary-color;
  cursor: pointer;
  &:hover { color: $primary-hover; }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

:deep(.el-table) {
  cursor: pointer;
}
</style>
