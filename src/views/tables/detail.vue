<template>
  <div class="page-container table-detail">
    <div v-if="table" class="detail-wrapper">
      <div class="detail-header card mb-16">
        <div class="flex-between">
          <div>
            <div class="flex items-center">
              <el-icon :size="32" color="#1890ff"><Grid /></el-icon>
              <h2 class="table-title">{{ table.database }}.{{ table.name }}</h2>
              <span class="status-badge ml-8" :class="statusClass">{{ statusText }}</span>
            </div>
            <p class="table-desc">{{ table.description }}</p>
          </div>
          <div class="header-actions">
            <el-button @click="$router.back()">
              <el-icon><ArrowLeft /></el-icon>返回
            </el-button>
            <el-button>
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button :type="isFavorited ? 'warning' : 'default'" @click="toggleFavorite">
              <el-icon><StarFilled v-if="isFavorited" /><Star v-else /></el-icon>
              {{ isFavorited ? '已收藏' : '收藏' }}
            </el-button>
            <el-button :type="isWatching ? 'success' : 'default'" @click="toggleWatch">
              <el-icon><BellFilled v-if="isWatching" /><Bell v-else /></el-icon>
              {{ isWatching ? '已关注' : '关注' }}
            </el-button>
            <el-button type="primary" @click="$router.push({ path: '/lineage', query: { table: table.name } })">
              <el-icon><Share /></el-icon>查看血缘
            </el-button>
          </div>
        </div>

        <el-row :gutter="24" class="meta-row">
          <el-col :span="4">
            <div class="meta-item">
              <label>负责人</label>
              <span>{{ table.owner }}</span>
            </div>
          </el-col>
          <el-col :span="4">
            <div class="meta-item">
              <label>数据量</label>
              <span>{{ formatNumber(table.rows) }} 行</span>
            </div>
          </el-col>
          <el-col :span="4">
            <div class="meta-item">
              <label>存储大小</label>
              <span>{{ table.size }}</span>
            </div>
          </el-col>
          <el-col :span="4">
            <div class="meta-item">
              <label>字段数</label>
              <span>{{ table.columns.length }} 个</span>
            </div>
          </el-col>
          <el-col :span="4">
            <div class="meta-item">
              <label>创建时间</label>
              <span>{{ table.createTime }}</span>
            </div>
          </el-col>
          <el-col :span="4">
            <div class="meta-item">
              <label>更新时间</label>
              <span>{{ table.updateTime }}</span>
            </div>
          </el-col>
        </el-row>

        <div class="tags-row">
          <label class="tags-label">标签：</label>
          <el-tag
            v-for="tag in table.tags"
            :key="tag"
            effect="light"
            style="margin-right: 8px"
          >
            {{ tag }}
          </el-tag>
        </div>
      </div>

      <el-tabs v-model="activeTab" class="card">
        <el-tab-pane label="字段信息" name="columns">
          <el-table :data="table.columns" stripe>
            <el-table-column type="index" label="#" width="50" />
            <el-table-column prop="name" label="字段名" min-width="160">
              <template #default="{ row }">
                <span class="column-name">
                  {{ row.name }}
                  <el-tag v-if="row.primaryKey" size="small" type="danger" effect="dark" style="margin-left:6px">PK</el-tag>
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="type" label="类型" width="140">
              <template #default="{ row }">
                <el-tag size="small" type="info" effect="plain">{{ row.type }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="可空" width="80" align="center">
              <template #default="{ row }">
                <el-icon v-if="row.nullable" color="#52c41a"><CircleCheckFilled /></el-icon>
                <el-icon v-else color="#ff4d4f"><CircleCloseFilled /></el-icon>
              </template>
            </el-table-column>
            <el-table-column prop="defaultValue" label="默认值" width="120">
              <template #default="{ row }">
                <span v-if="row.defaultValue !== undefined">{{ row.defaultValue }}</span>
                <span v-else class="text-muted">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" min-width="250" show-overflow-tooltip />
            <el-table-column label="操作" width="120">
              <template>
                <el-button link type="primary" size="small">编辑</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="样例数据" name="sample">
          <div class="sample-data">
            <div class="sample-tip">
              <el-icon><InfoFilled /></el-icon>
              以下为随机抽取的样例数据，仅供参考
            </div>
            <el-table :data="sampleData" stripe border size="small">
              <el-table-column
                v-for="col in table.columns.slice(0, 8)"
                :key="col.id"
                :prop="col.name"
                :label="col.name"
                min-width="120"
              />
            </el-table>
          </div>
        </el-tab-pane>

        <el-tab-pane label="数据质量" name="quality">
          <div class="quality-section">
            <div class="quality-overview">
              <div class="quality-score">
                <div class="score-value">92</div>
                <div class="score-label">综合质量分</div>
              </div>
              <div class="quality-rules">
                <div class="quality-rule-item">
                  <el-icon color="#52c41a" :size="20"><CircleCheckFilled /></el-icon>
                  <div>
                    <div class="rule-name">主键完整性</div>
                    <div class="rule-desc">通过率 100%</div>
                  </div>
                </div>
                <div class="quality-rule-item">
                  <el-icon color="#52c41a" :size="20"><CircleCheckFilled /></el-icon>
                  <div>
                    <div class="rule-name">字段非空校验</div>
                    <div class="rule-desc">通过率 98.5%</div>
                  </div>
                </div>
                <div class="quality-rule-item">
                  <el-icon color="#faad14" :size="20"><WarningFilled /></el-icon>
                  <div>
                    <div class="rule-name">数据时效性</div>
                    <div class="rule-desc">最近更新：2小时前</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="变更记录" name="history">
          <el-timeline>
            <el-timeline-item
              v-for="(h, idx) in historyList"
              :key="idx"
              :timestamp="h.time"
              :type="h.type"
              :icon="h.icon"
            >
              {{ h.content }}
              <span class="history-user"> - {{ h.user }}</span>
            </el-timeline-item>
          </el-timeline>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft, Edit, Share, Grid, CircleCheckFilled, CircleCloseFilled,
  InfoFilled, WarningFilled, Star, StarFilled, Bell, BellFilled
} from '@element-plus/icons-vue'
import type { TableInfo } from '@/types'
import { tableApi } from '@/api'
import { useFavoriteStore } from '@/stores/favorite'
import { useNotificationStore } from '@/stores/notification'

const route = useRoute()
const favoriteStore = useFavoriteStore()
const notificationStore = useNotificationStore()
const table = ref<TableInfo | null>(null)
const activeTab = ref('columns')

const isFavorited = computed(() => table.value ? favoriteStore.isFavorite(table.value.id) : false)
const isWatching = computed(() => table.value ? notificationStore.isWatching(table.value.id) : false)

function toggleFavorite() {
  if (!table.value) return
  const favorited = favoriteStore.toggleFavorite(table.value)
  ElMessage({
    message: favorited ? '已收藏该数据表' : '已取消收藏',
    type: favorited ? 'success' : 'info'
  })
}

async function toggleWatch() {
  if (!table.value) return
  try {
    const watched = await notificationStore.toggleWatch(table.value)
    ElMessage({
      message: watched ? '已关注该数据表，变更时会通知您' : '已取消关注',
      type: watched ? 'success' : 'info'
    })
  } catch (e) {
    ElMessage.error('操作失败')
  }
}

const statusMap: Record<string, { text: string; class: string }> = {
  active: { text: '正常', class: 'success' },
  inactive: { text: '停用', class: 'warning' },
  archived: { text: '已归档', class: 'info' }
}

const statusText = computed(() => table.value ? statusMap[table.value.status].text : '')
const statusClass = computed(() => table.value ? statusMap[table.value.status].class : '')

const sampleData = computed(() => {
  if (!table.value) return []
  const cols = table.value.columns.slice(0, 8)
  return Array.from({ length: 10 }, () => {
    const row: Record<string, any> = {}
    cols.forEach(col => {
      if (col.type.includes('int') || col.type.includes('bigint')) {
        row[col.name] = Math.floor(Math.random() * 10000)
      } else if (col.type.includes('decimal') || col.type.includes('float')) {
        row[col.name] = (Math.random() * 1000).toFixed(2)
      } else if (col.type.includes('date') || col.type.includes('time')) {
        row[col.name] = `2024-12-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')} 10:00:00`
      } else if (col.type.includes('tinyint')) {
        row[col.name] = Math.random() > 0.5 ? 1 : 0
      } else {
        row[col.name] = `sample_${Math.random().toString(36).slice(2, 8)}`
      }
    })
    return row
  })
})

const historyList = [
  { time: '2024-12-10 14:30:00', content: '新增字段 remark', type: 'primary', icon: Edit, user: '张三' },
  { time: '2024-12-08 09:15:00', content: '修改表描述信息', type: 'success', icon: Edit, user: '李四' },
  { time: '2024-12-01 16:45:00', content: '添加标签「核心数据」', type: 'warning', icon: Edit, user: '王五' },
  { time: '2024-11-20 11:20:00', content: '创建数据表', type: 'primary', icon: Edit, user: '张三' }
]

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num.toString()
}

onMounted(async () => {
  try {
    const id = route.params.id as string
    table.value = await tableApi.getById(id)
  } catch (e) {
    console.error(e)
    ElMessage.error('加载表详情失败')
  }
})
</script>

<style lang="scss" scoped>
.detail-wrapper {
  max-width: 1400px;
  margin: 0 auto;
}

.table-title {
  font-size: 22px;
  font-weight: 600;
  color: $text-primary;
  margin: 0 0 4px 10px;
}

.table-desc {
  font-size: 14px;
  color: $text-secondary;
  margin: 8px 0 20px 42px;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.meta-row {
  padding: 16px 0;
  border-top: 1px solid $border-color;
  border-bottom: 1px solid $border-color;
  margin-bottom: 16px;
}

.meta-item {
  label {
    display: block;
    font-size: 12px;
    color: $text-secondary;
    margin-bottom: 4px;
  }
  span {
    font-size: 14px;
    font-weight: 500;
    color: $text-primary;
  }
}

.tags-row {
  display: flex;
  align-items: center;
}

.tags-label {
  font-size: 14px;
  color: $text-secondary;
  margin-right: 8px;
}

.column-name {
  font-family: monospace;
  font-weight: 500;
}

.text-muted {
  color: $text-placeholder;
}

.sample-data {
  .sample-tip {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    background: #e6f7ff;
    border-radius: 6px;
    color: #1890ff;
    margin-bottom: 16px;
    font-size: 13px;
  }
}

.quality-section {
  .quality-overview {
    display: flex;
    gap: 40px;
    align-items: flex-start;
  }

  .quality-score {
    text-align: center;
    padding: 20px 40px;
    background: linear-gradient(135deg, rgba(82, 196, 26, 0.1), rgba(24, 144, 255, 0.1));
    border-radius: 12px;
  }

  .score-value {
    font-size: 48px;
    font-weight: 700;
    background: linear-gradient(135deg, #52c41a, #1890ff);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1;
  }

  .score-label {
    font-size: 14px;
    color: $text-secondary;
    margin-top: 8px;
  }

  .quality-rules {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .quality-rule-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    background: #fafafa;
    border-radius: 8px;
  }

  .rule-name {
    font-size: 14px;
    font-weight: 500;
    color: $text-primary;
  }

  .rule-desc {
    font-size: 12px;
    color: $text-secondary;
  }
}

.history-user {
  color: $text-secondary;
  font-size: 13px;
}
</style>
