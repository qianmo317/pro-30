<template>
  <div class="page-container">
    <el-row :gutter="24" class="mb-24">
      <el-col :span="6">
        <div class="stat-card quality-score-card">
          <div class="flex-between">
            <div>
              <div class="stat-card__label">综合质量分</div>
              <div class="quality-score-value">{{ report?.overallScore || 0 }}</div>
            </div>
            <div class="score-ring">
              <v-chart :option="scoreGaugeOption" style="width: 100px; height: 100px" autoresize />
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-card__label">规则总数</div>
          <div class="stat-card__value">{{ report?.totalRules || 0 }}</div>
          <div class="quality-stats mt-8">
            <span class="quality-count success">✓ {{ report?.passRules || 0 }} 通过</span>
            <span class="quality-count warning">! {{ report?.warningRules || 0 }} 警告</span>
            <span class="quality-count error">✗ {{ report?.failedRules || 0 }} 失败</span>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-card__label">质量维度分布</div>
          <v-chart :option="dimensionOption" style="height: 100px" autoresize />
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card">
          <div class="stat-card__label">检测趋势</div>
          <v-chart :option="trendOption" style="height: 100px" autoresize />
        </div>
      </el-col>
    </el-row>

    <div class="card mb-24">
      <div class="flex-between mb-16">
        <div>
          <div class="section-title" style="margin:0">检测规则</div>
        </div>
        <div class="toolbar-right">
          <el-select v-model="ruleFilter" placeholder="筛选类型" clearable style="width: 140px" class="mr-8">
            <el-option label="完整性" value="completeness" />
            <el-option label="唯一性" value="uniqueness" />
            <el-option label="准确性" value="accuracy" />
            <el-option label="一致性" value="consistency" />
            <el-option label="时效性" value="timeliness" />
          </el-select>
          <el-input
            v-model="ruleKeyword"
            placeholder="搜索规则"
            clearable
            style="width: 200px"
            class="mr-8"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-button>
            <el-icon><VideoCameraFilled /></el-icon>执行检测
          </el-button>
          <el-button type="primary">
            <el-icon><Plus /></el-icon>新建规则
          </el-button>
        </div>
      </div>

      <el-table :data="filteredRules" v-loading="rulesLoading" stripe>
        <el-table-column type="index" label="#" width="50" />
        <el-table-column prop="name" label="规则名称" min-width="200">
          <template #default="{ row }">
            <div class="rule-name-cell">
              <el-tag size="small" :type="ruleTypeMap[row.type].tagType" effect="light">
                {{ ruleTypeMap[row.type].label }}
              </el-tag>
              <span class="rule-name">{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="tableName" label="数据表" width="140">
          <template #default="{ row }">
            <span class="link-text" @click="$router.push(`/tables?name=${row.tableName}`)">
              {{ row.tableName }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="columnName" label="字段" width="120">
          <template #default="{ row }">
            <span v-if="row.columnName" class="code-text">{{ row.columnName }}</span>
            <span v-else class="text-muted">-</span>
          </template>
        </el-table-column>
        <el-table-column label="阈值" width="100" align="center">
          <template #default="{ row }">≥ {{ row.threshold }}%</template>
        </el-table-column>
        <el-table-column label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.enabled" size="small" />
          </template>
        </el-table-column>
        <el-table-column label="最新结果" width="140">
          <template #default="{ row }">
            <div v-if="getResult(row.id)" class="result-cell">
              <el-progress
                :percentage="getResult(row.id)!.score"
                :status="getResultStatus(row.id)"
                :stroke-width="8"
                :show-text="true"
              />
            </div>
            <span v-else class="text-muted">未检测</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small">运行</el-button>
            <el-button link type="primary" size="small">编辑</el-button>
            <el-button link type="primary" size="small">历史</el-button>
            <el-button link type="danger" size="small">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="card">
      <div class="flex-between mb-16">
        <div class="section-title" style="margin:0">最近检测记录</div>
        <el-button link type="primary">查看全部</el-button>
      </div>
      <el-table :data="results" stripe>
        <el-table-column prop="ruleName" label="规则名称" min-width="200" />
        <el-table-column prop="tableName" label="数据表" width="140" />
        <el-table-column label="检测结果" width="140">
          <template #default="{ row }">
            <span class="status-badge" :class="row.status">{{ statusText[row.status] }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="score" label="得分" width="100" align="center">
          <template #default="{ row }">
            <span :style="{ color: row.score >= 95 ? '#52c41a' : row.score >= 85 ? '#faad14' : '#ff4d4f', fontWeight: 600 }">
              {{ row.score }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="totalCount" label="总数" width="100" align="right">
          <template #default="{ row }">{{ formatNumber(row.totalCount) }}</template>
        </el-table-column>
        <el-table-column prop="passCount" label="通过" width="100" align="right">
          <template #default="{ row }">
            <span style="color:#52c41a">{{ formatNumber(row.passCount) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="failCount" label="失败" width="100" align="right">
          <template #default="{ row }">
            <span style="color:#ff4d4f">{{ formatNumber(row.failCount) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="executeTime" label="执行时间" width="170" />
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Search, Plus, VideoCameraFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { qualityApi } from '@/api'
import type { QualityRule, QualityReport, QualityResult } from '@/types'

const rulesLoading = ref(false)
const rules = ref<QualityRule[]>([])
const results = ref<QualityResult[]>([])
const report = ref<QualityReport | null>(null)
const ruleFilter = ref('')
const ruleKeyword = ref('')

const ruleTypeMap: Record<string, { label: string; tagType: string }> = {
  completeness: { label: '完整性', tagType: 'primary' },
  uniqueness: { label: '唯一性', tagType: 'success' },
  accuracy: { label: '准确性', tagType: 'warning' },
  consistency: { label: '一致性', tagType: 'danger' },
  timeliness: { label: '时效性', tagType: 'info' }
}

const statusText: Record<string, string> = {
  success: '通过',
  warning: '警告',
  failed: '失败'
}

const filteredRules = computed(() => {
  let list = rules.value
  if (ruleFilter.value) list = list.filter(r => r.type === ruleFilter.value)
  if (ruleKeyword.value) {
    const kw = ruleKeyword.value.toLowerCase()
    list = list.filter(r =>
      r.name.toLowerCase().includes(kw) ||
      r.tableName.toLowerCase().includes(kw)
    )
  }
  return list
})

const scoreGaugeOption = computed(() => ({
  series: [{
    type: 'gauge',
    startAngle: 90,
    endAngle: -270,
    pointer: { show: false },
    progress: {
      show: true,
      overlap: false,
      roundCap: true,
      clip: false,
      itemStyle: {
        color: (report.value?.overallScore || 0) >= 90 ? '#52c41a' : (report.value?.overallScore || 0) >= 75 ? '#faad14' : '#ff4d4f'
      }
    },
    axisLine: {
      lineStyle: {
        width: 8,
        color: [[1, '#eee']]
      }
    },
    splitLine: { show: false },
    axisTick: { show: false },
    axisLabel: { show: false },
    data: [{ value: report.value?.overallScore || 0 }],
    detail: { show: false },
    radius: '90%'
  }]
}))

const dimensionOption = computed(() => ({
  tooltip: { trigger: 'item' },
  grid: { left: 0, right: 0, top: 0, bottom: 0 },
  xAxis: { type: 'category', show: false, data: ['完整', '唯一', '准确', '一致', '时效'] },
  yAxis: { type: 'value', show: false, max: 100 },
  series: [{
    type: 'bar',
    data: [95, 98, 88, 92, 90],
    barWidth: 12,
    itemStyle: {
      color: (params: any) => {
        const colors = ['#1890ff', '#52c41a', '#faad14', '#722ed1', '#13c2c2']
        return colors[params.dataIndex]
      },
      borderRadius: [3, 3, 0, 0]
    }
  }]
}))

const trendOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 0, right: 0, top: 0, bottom: 0 },
  xAxis: { type: 'category', show: false, data: ['一', '二', '三', '四', '五', '六', '日'] },
  yAxis: { type: 'value', show: false, max: 100 },
  series: [{
    type: 'line',
    data: [88, 90, 92, 89, 93, 91, report.value?.overallScore || 92],
    smooth: true,
    symbol: 'none',
    lineStyle: { color: '#1890ff', width: 2 },
    areaStyle: {
      color: {
        type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [
          { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
          { offset: 1, color: 'rgba(24, 144, 255, 0.02)' }
        ]
      }
    }
  }]
}))

function getResult(ruleId: string): QualityResult | undefined {
  return results.value.find(r => r.ruleId === ruleId)
}

function getResultStatus(ruleId: string) {
  const r = getResult(ruleId)
  if (!r) return undefined
  if (r.status === 'success') return 'success'
  if (r.status === 'warning') return 'warning'
  return 'exception'
}

function formatNumber(num: number): string {
  if (num >= 10000) return (num / 10000).toFixed(1) + 'W'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num.toString()
}

onMounted(async () => {
  try {
    const [ruleRes, reportRes, resultRes] = await Promise.all([
      qualityApi.getRules({ pageSize: 100 }),
      qualityApi.getReport(),
      qualityApi.getResults()
    ])
    rules.value = ruleRes.list
    report.value = reportRes
    results.value = resultRes
  } catch (e) {
    console.error(e)
    ElMessage.error('加载质量数据失败')
  }
})
</script>

<style lang="scss" scoped>
.quality-score-card {
  .quality-score-value {
    font-size: 42px;
    font-weight: 700;
    background: linear-gradient(135deg, #52c41a, #1890ff);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    line-height: 1;
  }
}

.score-ring {
  flex-shrink: 0;
}

.mt-8 {
  margin-top: 8px;
}

.quality-stats {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.quality-count {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;

  &.success {
    background: rgba(82, 196, 26, 0.1);
    color: #52c41a;
  }
  &.warning {
    background: rgba(250, 173, 20, 0.1);
    color: #faad14;
  }
  &.error {
    background: rgba(255, 77, 79, 0.1);
    color: #ff4d4f;
  }
}

.mr-8 {
  margin-right: 8px;
}

.rule-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rule-name {
  font-size: 14px;
  color: $text-primary;
}

.link-text {
  color: $primary-color;
  cursor: pointer;
  &:hover { color: $primary-hover; text-decoration: underline; }
}

.code-text {
  font-family: monospace;
  color: $text-regular;
}

.text-muted {
  color: $text-placeholder;
}

.result-cell {
  width: 100%;
}
</style>
