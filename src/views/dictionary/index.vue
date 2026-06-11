<template>
  <div class="page-container dict-page">
    <div class="dict-layout">
      <div class="dict-sidebar card">
        <div class="sidebar-header">
          <div class="section-title" style="margin:0">字典类型</div>
          <el-button type="primary" size="small">
            <el-icon><Plus /></el-icon>新增
          </el-button>
        </div>
        <div class="search-box">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索字典"
            clearable
            size="small"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
        </div>
        <div class="dict-list">
          <div
            v-for="dict in filteredDicts"
            :key="dict.id"
            class="dict-item"
            :class="{ active: currentDict?.id === dict.id }"
            @click="selectDict(dict)"
          >
            <div class="dict-icon">
              <el-icon color="#1890ff"><Collection /></el-icon>
            </div>
            <div class="dict-info">
              <div class="dict-name">{{ dict.name }}</div>
              <div class="dict-code">{{ dict.code }}</div>
            </div>
            <el-tag size="small" type="info" effect="plain">
              {{ dict.items.length }}项
            </el-tag>
          </div>
        </div>
      </div>

      <div class="dict-content">
        <div v-if="currentDict" class="card">
          <div class="content-header">
            <div>
              <h2 class="content-title">{{ currentDict.name }}</h2>
              <p class="content-desc">{{ currentDict.description }}</p>
            </div>
            <div class="content-meta">
              <el-tag size="small" :type="currentDict.enabled ? 'success' : 'info'">
                {{ currentDict.enabled ? '已启用' : '已停用' }}
              </el-tag>
              <span class="meta-time">创建时间：{{ currentDict.createTime }}</span>
            </div>
          </div>

          <div class="toolbar">
            <div>
              <el-input
                v-model="itemKeyword"
                placeholder="搜索字典项"
                clearable
                size="small"
                style="width: 200px"
              >
                <template #prefix><el-icon><Search /></el-icon></template>
              </el-input>
            </div>
            <div>
              <el-button size="small">
                <el-icon><Download /></el-icon>导出
              </el-button>
              <el-button type="primary" size="small">
                <el-icon><Plus /></el-icon>新增字典项
              </el-button>
            </div>
          </div>

          <el-table :data="filteredItems" stripe>
            <el-table-column type="index" label="#" width="60" />
            <el-table-column prop="itemCode" label="字典编码" width="140">
              <template #default="{ row }">
                <el-tag size="small" type="primary" effect="plain">{{ row.itemCode }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="itemName" label="字典名称" min-width="180" />
            <el-table-column prop="sort" label="排序" width="80" align="center" />
            <el-table-column label="状态" width="100" align="center">
              <template #default="{ row }">
                <el-switch
                  v-model="row.enabled"
                  size="small"
                  active-text="启用"
                  inactive-text="停用"
                />
              </template>
            </el-table-column>
            <el-table-column prop="remark" label="备注" min-width="200" show-overflow-tooltip />
            <el-table-column label="操作" width="160" fixed="right">
              <template>
                <el-button link type="primary" size="small">编辑</el-button>
                <el-button link type="primary" size="small">上移</el-button>
                <el-button link type="danger" size="small">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <div v-else class="card empty-hint">
          <el-empty description="请选择左侧字典类型" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Search, Plus, Download, Collection } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { dictApi } from '@/api'
import type { DictType } from '@/types'

const dictList = ref<DictType[]>([])
const currentDict = ref<DictType | null>(null)
const searchKeyword = ref('')
const itemKeyword = ref('')

const filteredDicts = computed(() => {
  if (!searchKeyword.value) return dictList.value
  const kw = searchKeyword.value.toLowerCase()
  return dictList.value.filter(d =>
    d.name.includes(searchKeyword.value) ||
    d.code.toLowerCase().includes(kw)
  )
})

const filteredItems = computed(() => {
  if (!currentDict.value) return []
  if (!itemKeyword.value) return currentDict.value.items
  const kw = itemKeyword.value.toLowerCase()
  return currentDict.value.items.filter(i =>
    i.itemName.includes(itemKeyword.value) ||
    i.itemCode.toLowerCase().includes(kw)
  )
})

function selectDict(dict: DictType) {
  currentDict.value = dict
}

onMounted(async () => {
  try {
    const res = await dictApi.getList({ pageSize: 100 })
    dictList.value = res.list
    if (dictList.value.length > 0) {
      currentDict.value = dictList.value[0]
    }
  } catch (e) {
    console.error(e)
    ElMessage.error('加载字典数据失败')
  }
})
</script>

<style lang="scss" scoped>
.dict-layout {
  display: flex;
  gap: 20px;
  height: calc(100vh - #{$header-height} - 48px);
}

.dict-sidebar {
  width: 320px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  padding: 16px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.search-box {
  margin-bottom: 12px;
}

.dict-list {
  flex: 1;
  overflow-y: auto;
  margin-right: -16px;
  padding-right: 16px;
}

.dict-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: $transition-base;
  margin-bottom: 4px;

  &:hover {
    background: $content-bg;
  }

  &.active {
    background: rgba($primary-color, 0.1);
  }
}

.dict-icon {
  width: 36px;
  height: 36px;
  background: rgba($primary-color, 0.1);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dict-info {
  flex: 1;
  min-width: 0;
}

.dict-name {
  font-size: 14px;
  font-weight: 500;
  color: $text-primary;
}

.dict-code {
  font-size: 12px;
  color: $text-secondary;
  font-family: monospace;
  margin-top: 2px;
}

.dict-content {
  flex: 1;
  min-width: 0;
  overflow: auto;
}

.content-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding-bottom: 16px;
  margin-bottom: 20px;
  border-bottom: 1px solid $border-color;
}

.content-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
  color: $text-primary;
}

.content-desc {
  font-size: 14px;
  color: $text-secondary;
  margin: 4px 0 0;
}

.content-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.meta-time {
  font-size: 13px;
  color: $text-secondary;
}

.empty-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}
</style>
