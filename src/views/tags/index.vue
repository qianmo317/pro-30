<template>
  <div class="page-container tags-page">
    <div class="tags-layout">
      <div class="tags-sidebar card">
        <div class="sidebar-header">
          <div class="section-title" style="margin:0">标签分类</div>
        </div>
        <div class="category-list">
          <div
            class="category-item"
            :class="{ active: !selectedCategory }"
            @click="selectedCategory = ''"
          >
            <span class="category-dot" style="background: linear-gradient(135deg,#1890ff,#13c2c2)"></span>
            <span class="category-name">全部标签</span>
            <span class="category-count">{{ totalTags }}</span>
          </div>
          <div
            v-for="cat in categories"
            :key="cat.id"
            class="category-item"
            :class="{ active: selectedCategory === cat.name }"
            @click="selectedCategory = cat.name"
          >
            <span class="category-dot" :style="{ background: cat.color }"></span>
            <span class="category-name">{{ cat.name }}</span>
            <span class="category-count">{{ cat.tagCount }}</span>
          </div>
        </div>
        <el-button type="primary" style="width:100%;margin-top:16px">
          <el-icon><Plus /></el-icon>新建分类
        </el-button>
      </div>

      <div class="tags-content">
        <div class="card mb-16">
          <div class="toolbar">
            <div>
              <el-input
                v-model="keyword"
                placeholder="搜索标签名称或描述"
                clearable
                style="width: 280px"
              >
                <template #prefix><el-icon><Search /></el-icon></template>
              </el-input>
            </div>
            <div>
              <el-button>
                <el-icon><Download /></el-icon>导出
              </el-button>
              <el-button type="primary">
                <el-icon><Plus /></el-icon>新建标签
              </el-button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="tags-grid">
            <div
              v-for="tag in filteredTags"
              :key="tag.id"
              class="tag-card"
              :style="{ '--tag-color': tag.color }"
            >
              <div class="tag-card-header">
                <span
                  class="tag-chip"
                  :style="{ background: tag.color + '18', color: tag.color, borderColor: tag.color + '40' }"
                >
                  {{ tag.name }}
                </span>
                <el-dropdown>
                  <el-button text size="small">
                    <el-icon><MoreFilled /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item>编辑</el-dropdown-item>
                      <el-dropdown-item>查看关联</el-dropdown-item>
                      <el-dropdown-item divided type="danger">删除</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
              <p class="tag-desc">{{ tag.description }}</p>
              <div class="tag-card-footer">
                <div class="tag-category" :style="{ color: getCategoryColor(tag.category) }">
                  <el-icon><Collection /></el-icon>
                  {{ tag.category }}
                </div>
                <div class="tag-usage">
                  <el-icon><Link /></el-icon>
                  {{ tag.useCount }} 次引用
                </div>
              </div>
              <div class="tag-create-time">
                创建于 {{ tag.createTime.split(' ')[0] }}
              </div>
            </div>
          </div>

          <div v-if="filteredTags.length === 0" class="empty-tags">
            <el-empty description="暂无标签数据" />
          </div>

          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="pagination.page"
              v-model:page-size="pagination.pageSize"
              :page-sizes="[12, 24, 48]"
              :total="pagination.total"
              layout="total, sizes, prev, pager, next"
              background
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { Search, Plus, Download, MoreFilled, Collection, Link } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { tagApi } from '@/api'
import type { Tag, TagCategory } from '@/types'

const categories = ref<TagCategory[]>([])
const tags = ref<Tag[]>([])
const selectedCategory = ref('')
const keyword = ref('')
const pagination = ref({ page: 1, pageSize: 12, total: 0 })

const totalTags = computed(() => tags.value.length)

const categoryColorMap = computed(() => {
  const map: Record<string, string> = {}
  categories.value.forEach(c => { map[c.name] = c.color })
  return map
})

function getCategoryColor(name: string): string {
  return categoryColorMap.value[name] || '#1890ff'
}

const allTagsList = computed(() => {
  let list = tags.value
  if (selectedCategory.value) {
    list = list.filter(t => t.category === selectedCategory.value)
  }
  if (keyword.value) {
    const kw = keyword.value.toLowerCase()
    list = list.filter(t =>
      t.name.includes(keyword.value) ||
      t.description.toLowerCase().includes(kw)
    )
  }
  return list
})

watch(allTagsList, (list) => {
  pagination.value.total = list.length
  if (pagination.value.page > Math.max(1, Math.ceil(list.length / pagination.value.pageSize))) {
    pagination.value.page = 1
  }
}, { immediate: true })

const filteredTags = computed(() => {
  const list = allTagsList.value
  const start = (pagination.value.page - 1) * pagination.value.pageSize
  return list.slice(start, start + pagination.value.pageSize)
})

onMounted(async () => {
  try {
    const [catRes, tagRes] = await Promise.all([
      tagApi.getCategories(),
      tagApi.getList({ pageSize: 100 })
    ])
    categories.value = catRes
    tags.value = tagRes.list
  } catch (e) {
    console.error(e)
    ElMessage.error('加载标签数据失败')
  }
})
</script>

<style lang="scss" scoped>
.tags-page {
  padding: 24px;
  height: 100%;
}

.tags-layout {
  display: flex;
  gap: 20px;
}

.tags-sidebar {
  width: 260px;
  flex-shrink: 0;
  padding: 20px;
}

.sidebar-header {
  margin-bottom: 16px;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.category-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: $transition-base;

  &:hover {
    background: $content-bg;
  }

  &.active {
    background: rgba($primary-color, 0.1);
  }
}

.category-dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  margin-right: 10px;
  flex-shrink: 0;
}

.category-name {
  flex: 1;
  font-size: 14px;
  color: $text-regular;
}

.category-count {
  font-size: 12px;
  color: $text-secondary;
  background: $content-bg;
  padding: 2px 8px;
  border-radius: 10px;
}

.tags-content {
  flex: 1;
  min-width: 0;
}

.tags-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.tag-card {
  padding: 16px;
  background: #fafafa;
  border: 1px solid $border-color;
  border-radius: 10px;
  transition: $transition-base;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 3px;
    height: 100%;
    background: var(--tag-color);
  }

  &:hover {
    box-shadow: $shadow-base;
    border-color: var(--tag-color);
    background: #fff;
    transform: translateY(-2px);
  }
}

.tag-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.tag-chip {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 14px;
  font-size: 13px;
  font-weight: 500;
  border: 1px solid;
}

.tag-desc {
  font-size: 13px;
  color: $text-secondary;
  margin: 0 0 12px;
  line-height: 1.5;
  min-height: 40px;
}

.tag-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px dashed $border-color;
  margin-bottom: 8px;
}

.tag-category,
.tag-usage {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
}

.tag-usage {
  color: $text-secondary;
}

.tag-create-time {
  font-size: 11px;
  color: $text-placeholder;
}

.empty-tags {
  padding: 60px 0;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
