<template>
  <div class="page-container">
    <div class="stat-grid mb-24">
      <div class="stat-card" v-for="stat in statCards" :key="stat.label">
        <div class="flex-between">
          <div>
            <div class="stat-card__label">{{ stat.label }}</div>
            <div class="stat-card__value">{{ stat.value }}</div>
          </div>
          <div class="stat-icon" :style="{ background: stat.bgColor }">
            <el-icon :size="24" :color="stat.iconColor">
              <component :is="stat.icon" />
            </el-icon>
          </div>
        </div>
        <div class="stat-card__trend" :class="stat.trend >= 0 ? 'up' : 'down'">
          <el-icon><component :is="stat.trend >= 0 ? 'Top' : 'Bottom'" /></el-icon>
          {{ Math.abs(stat.trend) }}% 较上周
        </div>
      </div>
    </div>

    <div class="card favorites-card mb-24">
      <div class="flex-between mb-16">
        <div class="section-title favorites-title" style="margin:0">
          我的收藏
          <span class="favorites-count">{{ favoriteStore.favoriteCount }}</span>
        </div>
        <el-button link type="primary" @click="$router.push('/tables')">管理数据表</el-button>
      </div>

      <div v-if="favoriteStore.favorites.length === 0" class="favorites-empty">
        <el-icon :size="44" color="#faad14"><StarFilled /></el-icon>
        <p class="favorites-empty__text">还没有收藏的数据表，去把常用的表收藏起来吧</p>
        <el-button type="primary" @click="$router.push('/tables')">去收藏常用表</el-button>
      </div>

      <div v-else class="favorites-grid">
        <div
          v-for="item in favoriteStore.favorites"
          :key="item.id"
          class="favorite-item"
          @click="$router.push(`/tables/${item.id}`)"
        >
          <div class="favorite-item__header">
            <el-icon :size="18" color="#1890ff"><Grid /></el-icon>
            <span class="favorite-item__name">{{ item.database }}.{{ item.name }}</span>
            <span class="status-badge" :class="favoriteStatusMap[item.status].class">
              {{ favoriteStatusMap[item.status].text }}
            </span>
          </div>
          <p class="favorite-item__desc">{{ item.description }}</p>
          <div class="favorite-item__footer">
            <span class="favorite-item__owner">
              <el-icon><User /></el-icon>{{ item.owner }}
            </span>
            <span class="favorite-item__rows">{{ formatNumber(item.rows) }} 行</span>
          </div>
        </div>
      </div>
    </div>

    <el-row :gutter="24" class="mb-24">
      <el-col :span="16">
        <div class="card">
          <div class="flex-between mb-16">
            <div class="section-title" style="margin:0">数据质量趋势</div>
            <el-radio-group v-model="qualityPeriod" size="small">
              <el-radio-button value="7">近7天</el-radio-button>
              <el-radio-button value="30">近30天</el-radio-button>
              <el-radio-button value="90">近90天</el-radio-button>
            </el-radio-group>
          </div>
          <v-chart :option="qualityTrendOption" style="height: 320px" autoresize />
        </div>
      </el-col>
      <el-col :span="8">
        <div class="card" style="height:100%">
          <div class="section-title">数据分层分布</div>
          <v-chart :option="layerPieOption" style="height: 280px" autoresize />
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="24">
      <el-col :span="12">
        <div class="card" style="height:100%">
          <div class="flex-between mb-16">
            <div class="section-title" style="margin:0">最近更新的数据表</div>
            <el-button link type="primary" @click="$router.push('/tables')">查看全部</el-button>
          </div>
          <el-table :data="recentTables" stripe>
            <el-table-column prop="name" label="表名" min-width="140">
              <template #default="{ row }">
                <span class="link-text" @click="$router.push(`/tables/${row.id}`)">{{ row.database }}.{{ row.name }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="rows" label="数据量" width="100">
              <template #default="{ row }">{{ formatNumber(row.rows) }}</template>
            </el-table-column>
            <el-table-column prop="owner" label="负责人" width="90" />
            <el-table-column prop="updateTime" label="更新时间" width="160" />
          </el-table>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="card" style="height:100%">
          <div class="flex-between mb-16">
            <div class="section-title" style="margin:0">热门标签</div>
            <el-button link type="primary" @click="$router.push('/tags')">管理标签</el-button>
          </div>
          <div class="tag-cloud">
            <span
              v-for="tag in hotTags"
              :key="tag.id"
              class="hot-tag"
              :style="{ background: tag.color + '15', color: tag.color, borderColor: tag.color + '40' }"
            >
              {{ tag.name }}
              <span class="tag-count">{{ tag.useCount }}</span>
            </span>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  Grid, Menu, PriceTag, CircleCheck, Top, Bottom, StarFilled, User
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { dashboardApi, tableApi, tagApi } from '@/api'
import { useFavoriteStore } from '@/stores/favorite'
import type { DashboardStats, TableInfo, Tag } from '@/types'

const favoriteStore = useFavoriteStore()
const stats = ref<DashboardStats | null>(null)
const recentTables = ref<TableInfo[]>([])
const hotTags = ref<Tag[]>([])
const qualityPeriod = ref('7')

const favoriteStatusMap: Record<string, { text: string; class: string }> = {
  active: { text: '正常', class: 'success' },
  inactive: { text: '停用', class: 'warning' },
  archived: { text: '已归档', class: 'info' }
}

const statCards = computed(() => [
  {
    label: '数据表总数',
    value: stats.value?.totalTables || 0,
    icon: Grid,
    trend: stats.value?.tableGrowth || 0,
    bgColor: 'rgba(24, 144, 255, 0.1)',
    iconColor: '#1890ff'
  },
  {
    label: '字段总数',
    value: formatNumber(stats.value?.totalColumns || 0),
    icon: Menu,
    trend: 8.6,
    bgColor: 'rgba(82, 196, 26, 0.1)',
    iconColor: '#52c41a'
  },
  {
    label: '标签总数',
    value: stats.value?.totalTags || 0,
    icon: PriceTag,
    trend: 15.3,
    bgColor: 'rgba(114, 46, 209, 0.1)',
    iconColor: '#722ed1'
  },
  {
    label: '数据质量分',
    value: stats.value?.qualityScore || 0,
    icon: CircleCheck,
    trend: stats.value?.qualityTrend || 0,
    bgColor: 'rgba(250, 173, 20, 0.1)',
    iconColor: '#faad14'
  }
])

const qualityTrendOption = computed(() => {
  const days = Number(qualityPeriod.value)
  const dates = Array.from({ length: days }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (days - 1 - i))
    return `${d.getMonth() + 1}/${d.getDate()}`
  })
  const scores = dates.map(() => Math.floor(Math.random() * 15) + 82)
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 30, bottom: 30 },
    xAxis: {
      type: 'category',
      data: dates,
      axisLine: { lineStyle: { color: '#e8e8e8' } },
      axisLabel: { color: '#8c8c8c' }
    },
    yAxis: {
      type: 'value',
      min: 70,
      max: 100,
      splitLine: { lineStyle: { color: '#f0f0f0' } },
      axisLabel: { color: '#8c8c8c' }
    },
    series: [{
      name: '质量分',
      type: 'line',
      data: scores,
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { color: '#1890ff', width: 3 },
      itemStyle: { color: '#1890ff' },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(24, 144, 255, 0.25)' },
            { offset: 1, color: 'rgba(24, 144, 255, 0.02)' }
          ]
        }
      }
    }]
  }
})

const layerPieOption = computed(() => ({
  tooltip: { trigger: 'item', formatter: '{b}: {c} 张 ({d}%)' },
  legend: { bottom: 0, itemWidth: 10, itemHeight: 10 },
  series: [{
    type: 'pie',
    radius: ['50%', '72%'],
    avoidLabelOverlap: true,
    itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
    label: { show: true, formatter: '{b}\n{d}%', fontSize: 12 },
    labelLine: { length: 8, length2: 8 },
    data: [
      { value: 68, name: 'ODS层', itemStyle: { color: '#1890ff' } },
      { value: 52, name: 'DWD层', itemStyle: { color: '#13c2c2' } },
      { value: 38, name: 'DWS层', itemStyle: { color: '#52c41a' } },
      { value: 24, name: 'ADS层', itemStyle: { color: '#faad14' } },
      { value: 16, name: 'DIM层', itemStyle: { color: '#722ed1' } }
    ]
  }]
}))

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num.toString()
}

onMounted(async () => {
  try {
    const [statRes, tableRes, tagRes] = await Promise.all([
      dashboardApi.getStats(),
      tableApi.getList({ pageSize: 5 }),
      tagApi.getList({ pageSize: 10 })
    ])
    stats.value = statRes
    recentTables.value = tableRes.list
    hotTags.value = tagRes.list.sort((a, b) => b.useCount - a.useCount).slice(0, 10)
  } catch (e) {
    console.error(e)
    ElMessage.error('加载概览数据失败')
  }
})
</script>

<style lang="scss" scoped>
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.link-text {
  color: $primary-color;
  cursor: pointer;
  &:hover { color: $primary-hover; text-decoration: underline; }
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.hot-tag {
  display: inline-flex;
  align-items: center;
  padding: 6px 14px;
  border-radius: 16px;
  border: 1px solid;
  font-size: 13px;
  transition: $transition-base;
  cursor: pointer;

  &:hover {
    transform: translateY(-2px);
  }
}

.tag-count {
  margin-left: 6px;
  padding: 0 6px;
  font-size: 11px;
  background: rgba(0, 0, 0, 0.08);
  border-radius: 10px;
}

.favorites-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.favorites-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 11px;
  background: rgba(250, 173, 20, 0.12);
  color: $warning-color;
  font-size: 12px;
  font-weight: 600;
}

.favorites-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
  gap: 12px;

  &__text {
    margin: 4px 0 8px;
    color: $text-secondary;
    font-size: 14px;
  }
}

.favorites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.favorite-item {
  display: flex;
  flex-direction: column;
  padding: 16px;
  border: 1px solid $border-color;
  border-radius: $border-radius-lg;
  cursor: pointer;
  transition: $transition-base;

  &:hover {
    border-color: $primary-color;
    box-shadow: $shadow-base;
    transform: translateY(-2px);
  }

  &__header {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 10px;
  }

  &__name {
    flex: 1;
    font-size: 14px;
    font-weight: 600;
    color: $text-primary;
    font-family: monospace;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__desc {
    margin: 0 0 12px;
    font-size: 13px;
    color: $text-secondary;
    line-height: 1.5;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: auto;
    font-size: 12px;
    color: $text-secondary;
  }

  &__owner {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  &__rows {
    color: $text-regular;
    font-weight: 500;
  }
}

@media (max-width: 1200px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
