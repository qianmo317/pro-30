<template>
  <div class="page-container search-page">
    <div class="search-header card">
      <div class="search-box-wrapper">
        <el-input
          v-model="keyword"
          class="search-input"
          size="large"
          placeholder="搜索数据表、字段、字典..."
          clearable
          @keyup.enter="doSearch"
        >
          <template #prefix>
            <el-icon :size="20"><Search /></el-icon>
          </template>
          <template #append>
            <el-button type="primary" @click="doSearch" :loading="loading">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
          </template>
        </el-input>
      </div>
      <div class="search-tags" v-if="hotKeywords.length">
        <span class="tag-label">热门搜索：</span>
        <el-tag
          v-for="kw in hotKeywords"
          :key="kw"
          class="hot-tag"
          effect="plain"
          @click="useKeyword(kw)"
        >
          {{ kw }}
        </el-tag>
      </div>
    </div>

    <div class="search-layout">
      <div class="search-filters card">
        <div class="filter-group">
          <div class="filter-title">
            <el-icon><Filter /></el-icon>资源类型
          </div>
          <div class="filter-options">
            <label
              v-for="t in typeOptions"
              :key="t.value"
              class="filter-option"
              :class="{ active: filters.type === t.value }"
              @click="filters.type = filters.type === t.value ? '' : t.value"
            >
              <span class="option-dot" :style="{ background: t.color }"></span>
              <span>{{ t.label }}</span>
            </label>
          </div>
        </div>

        <div class="filter-group">
          <div class="filter-title">
            <el-icon><Coin /></el-icon>数据库
          </div>
          <div class="filter-options">
            <label
              v-for="db in databases"
              :key="db"
              class="filter-option"
              :class="{ active: filters.database === db }"
              @click="filters.database = filters.database === db ? '' : db"
            >
              <span>{{ db }}</span>
            </label>
          </div>
        </div>

        <div class="filter-group">
          <div class="filter-title">
            <el-icon><PriceTag /></el-icon>标签筛选
          </div>
          <div class="filter-tags">
            <el-tag
              v-for="tag in allTags.slice(0, 10)"
              :key="tag.id"
              size="small"
              effect="light"
              :class="{ active: filters.tag === tag.name }"
              :style="filters.tag === tag.name ? { background: tag.color, color: '#fff', borderColor: tag.color } : {}"
              @click="filters.tag = filters.tag === tag.name ? '' : tag.name"
            >
              {{ tag.name }}
            </el-tag>
          </div>
        </div>

        <el-button link type="primary" style="padding:0" @click="resetFilters">
          <el-icon><Refresh /></el-icon>重置筛选
        </el-button>
      </div>

      <div class="search-results">
        <div class="results-header card">
          <div class="results-count">
            共找到 <b>{{ pagination.total }}</b> 条结果
            <span v-if="keyword">，搜索 "<b>{{ keyword }}</b>"</span>
          </div>
          <div class="results-sort">
            <span class="sort-label">排序：</span>
            <el-select v-model="sortBy" size="small" style="width: 120px">
              <el-option label="相关度" value="relevance" />
              <el-option label="最新更新" value="update" />
              <el-option label="名称" value="name" />
            </el-select>
          </div>
        </div>

        <div class="results-list card">
          <div
            v-for="item in results"
            :key="item.id"
            class="result-item"
            @click="goDetail(item)"
          >
            <div class="result-icon" :style="{ background: getTypeColor(item.type) + '15', color: getTypeColor(item.type) }">
              <el-icon :size="20">
                <component :is="getTypeIcon(item.type)" />
              </el-icon>
            </div>
            <div class="result-content">
              <div class="result-header">
                <h3 class="result-title" v-html="item.highlight || item.name"></h3>
                <span class="result-type-tag" :style="{ background: getTypeColor(item.type) + '15', color: getTypeColor(item.type) }">
                  {{ getTypeLabel(item.type) }}
                </span>
                <span class="result-score">相关度 {{ item.score }}%</span>
              </div>
              <div class="result-desc">{{ item.description }}</div>
              <div class="result-meta">
                <span v-if="item.database" class="meta-item">
                  <el-icon><Coin /></el-icon>
                  {{ item.database }}
                </span>
                <span class="meta-tags" v-if="item.tags.length">
                  <el-tag
                    v-for="tag in item.tags.slice(0, 3)"
                    :key="tag"
                    size="small"
                    effect="plain"
                  >
                    {{ tag }}
                  </el-tag>
                </span>
              </div>
            </div>
          </div>

          <el-empty v-if="!loading && results.length === 0" description="未找到匹配的元数据，请调整搜索条件" />
          <div v-if="loading" class="loading-more">
            <el-icon class="is-loading" :size="20"><Loading /></el-icon>
            搜索中...
          </div>
        </div>

        <div class="pagination-wrapper card">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            background
            @current-change="doSearch"
            @size-change="doSearch"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Search, Filter, Coin, PriceTag, Refresh, Loading, Grid,
  List, Collection, Link
} from '@element-plus/icons-vue'
import { searchApi, tableApi, tagApi } from '@/api'
import type { MetadataSearchResult, Tag } from '@/types'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const keyword = ref('')
const sortBy = ref('relevance')
const databases = ref<string[]>([])
const allTags = ref<Tag[]>([])
const results = ref<MetadataSearchResult[]>([])
const hotKeywords = ['用户', '订单', '销售报表', '产品', '支付', '敏感数据']

const filters = reactive({
  type: '',
  database: '',
  tag: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const typeOptions = [
  { value: 'table', label: '数据表', color: '#1890ff' },
  { value: 'column', label: '字段', color: '#52c41a' },
  { value: 'dict', label: '数据字典', color: '#faad14' },
  { value: 'api', label: 'API', color: '#722ed1' }
]

function getTypeColor(type: string): string {
  return typeOptions.find(t => t.value === type)?.color || '#1890ff'
}

function getTypeLabel(type: string): string {
  return typeOptions.find(t => t.value === type)?.label || type
}

function getTypeIcon(type: string) {
  const map: Record<string, any> = {
    table: Grid,
    column: List,
    dict: Collection,
    api: Link
  }
  return map[type] || Grid
}

function useKeyword(kw: string) {
  keyword.value = kw
  doSearch()
}

function resetFilters() {
  filters.type = ''
  filters.database = ''
  filters.tag = ''
}

async function doSearch() {
  loading.value = true
  try {
    const res = await searchApi.search({
      keyword: keyword.value,
      type: filters.type,
      database: filters.database,
      tag: filters.tag,
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    results.value = res.list
    pagination.total = res.total
  } finally {
    loading.value = false
  }
}

function goDetail(item: any) {
  if (item.type === 'table') {
    router.push(`/tables/${item.id}`)
  } else if (item.type === 'column') {
    if (item._tableId) {
      router.push(`/tables/${item._tableId}`)
    } else {
      ElMessage.info(`字段详情: ${item.name}`)
    }
  } else if (item.type === 'dict') {
    router.push('/dictionary')
    ElMessage.info(`已跳转到字典页，选中字典「${item.name}」`)
  } else if (item.type === 'api') {
    ElMessage.info(`API 详情: ${item.name}`)
  }
}

onMounted(async () => {
  try {
    if (route.query.q) {
      keyword.value = route.query.q as string
    }
    const [dbRes, tagRes] = await Promise.all([
      tableApi.getDatabases(),
      tagApi.getAllTags()
    ])
    databases.value = dbRes
    allTags.value = tagRes
    if (keyword.value || !route.query.q) {
      doSearch()
    }
  } catch (e) {
    console.error(e)
    ElMessage.error('加载搜索数据失败')
  }
})
</script>

<style lang="scss" scoped>
.search-page {
  padding: 24px;
}

.search-header {
  padding: 32px 40px;
  margin-bottom: 20px;
  background: linear-gradient(135deg, #f0f7ff 0%, #e6fffb 100%);
  border: 1px solid rgba(24, 144, 255, 0.1);
}

.search-box-wrapper {
  max-width: 700px;
  margin: 0 auto;
}

.search-input {
  :deep(.el-input__wrapper) {
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    border-radius: 10px;
  }
}

.search-tags {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 16px;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-label {
  font-size: 13px;
  color: $text-secondary;
}

.hot-tag {
  cursor: pointer;
  transition: $transition-base;

  &:hover {
    color: $primary-color;
    border-color: $primary-color;
  }
}

.search-layout {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.search-filters {
  width: 240px;
  flex-shrink: 0;
  padding: 20px;
}

.filter-group {
  margin-bottom: 24px;
}

.filter-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: 12px;
}

.filter-options {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  color: $text-regular;
  transition: $transition-base;

  &:hover {
    background: $content-bg;
  }

  &.active {
    background: rgba($primary-color, 0.1);
    color: $primary-color;
    font-weight: 500;
  }
}

.option-dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
}

.filter-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;

  :deep(.el-tag) {
    cursor: pointer;
  }
}

.search-results {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.results-header {
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.results-count {
  font-size: 14px;
  color: $text-regular;

  b {
    color: $primary-color;
    font-size: 16px;
  }
}

.results-sort {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sort-label {
  font-size: 13px;
  color: $text-secondary;
}

.result-item {
  display: flex;
  gap: 16px;
  padding: 20px 24px;
  border-bottom: 1px solid $border-color;
  cursor: pointer;
  transition: $transition-base;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: #fafbfc;

    .result-title {
      color: $primary-color;
    }
  }
}

.result-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.result-content {
  flex: 1;
  min-width: 0;
}

.result-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.result-title {
  font-size: 16px;
  font-weight: 500;
  color: $text-primary;
  margin: 0;
  transition: color 0.2s;

  :deep(em) {
    color: $primary-color;
    font-style: normal;
    font-weight: 600;
  }
}

.result-type-tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  flex-shrink: 0;
}

.result-score {
  font-size: 12px;
  color: $text-secondary;
  margin-left: auto;
}

.result-desc {
  font-size: 13px;
  color: $text-secondary;
  margin-bottom: 10px;
  line-height: 1.6;
}

.result-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: $text-secondary;
}

.meta-tags {
  display: flex;
  gap: 6px;
}

.loading-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px;
  color: $text-secondary;
}

.pagination-wrapper {
  padding: 16px 24px;
  display: flex;
  justify-content: flex-end;
}
</style>
