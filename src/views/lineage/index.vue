<template>
  <div class="page-container lineage-page">
    <div class="lineage-layout">
      <div class="lineage-sidebar card">
        <div class="sidebar-section">
          <div class="section-title" style="margin:0 0 12px">筛选条件</div>
          <div class="filter-item">
            <label>选择数据表</label>
            <el-select
              v-model="selectedTable"
              placeholder="选择要分析的表"
              filterable
              clearable
              style="width: 100%"
            >
              <el-option
                v-for="t in tableOptions"
                :key="t.id"
                :label="`${t.database}.${t.name}`"
                :value="t.id"
              />
            </el-select>
          </div>
          <div class="filter-item">
            <label>血缘方向</label>
            <el-radio-group v-model="direction">
              <el-radio-button value="both">全部</el-radio-button>
              <el-radio-button value="up">上游</el-radio-button>
              <el-radio-button value="down">下游</el-radio-button>
            </el-radio-group>
          </div>
          <div class="filter-item">
            <label>展示层级</label>
            <el-slider v-model="depth" :min="1" :max="5" :marks="{ 1: '1层', 3: '3层', 5: '5层' }" />
          </div>
          <el-button type="primary" style="width:100%">
            <el-icon><Refresh /></el-icon>刷新血缘
          </el-button>
        </div>

        <div class="sidebar-section">
          <div class="section-title" style="margin:0 0 12px">节点类型</div>
          <div class="legend-list">
            <div class="legend-item">
              <span class="legend-dot" style="background:#1890ff"></span>
              <span>数据表</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot" style="background:#13c2c2"></span>
              <span>视图</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot" style="background:#faad14"></span>
              <span>ETL任务</span>
            </div>
            <div class="legend-item">
              <span class="legend-dot" style="background:#722ed1"></span>
              <span>API接口</span>
            </div>
          </div>
        </div>

        <div class="sidebar-section" v-if="selectedNode">
          <div class="section-title" style="margin:0 0 12px">节点详情</div>
          <div class="node-detail">
            <div class="node-detail-item">
              <label>名称</label>
              <span>{{ selectedNode.name }}</span>
            </div>
            <div class="node-detail-item">
              <label>类型</label>
              <span>{{ typeMap[selectedNode.type] }}</span>
            </div>
            <div class="node-detail-item">
              <label>所属库</label>
              <span>{{ selectedNode.database || '-' }}</span>
            </div>
            <div class="node-detail-item">
              <label>层级</label>
              <span>第 {{ selectedNode.level !== undefined ? selectedNode.level + 1 : '-' }} 层</span>
            </div>
          </div>
        </div>
      </div>

      <div class="lineage-chart card">
        <div class="chart-toolbar">
          <div class="chart-title">
            <el-icon :size="18" color="#1890ff"><Share /></el-icon>
            <span>数据血缘关系图</span>
          </div>
          <div class="chart-actions">
            <el-button size="small" @click="zoomIn">
              <el-icon><ZoomIn /></el-icon>放大
            </el-button>
            <el-button size="small" @click="zoomOut">
              <el-icon><ZoomOut /></el-icon>缩小
            </el-button>
            <el-button size="small" @click="resetView">
              <el-icon><Refresh /></el-icon>重置
            </el-button>
            <el-button size="small" @click="toggleLayout">
              <el-icon><Sort /></el-icon>{{ layoutMode === 'horizontal' ? '垂直布局' : '水平布局' }}
            </el-button>
          </div>
        </div>
        <div ref="chartRef" class="chart-container"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as d3 from 'd3'
import { Refresh, ZoomIn, ZoomOut, Sort, Share } from '@element-plus/icons-vue'
import { lineageApi, tableApi } from '@/api'
import type { DataLineageNode, TableInfo } from '@/types'

const route = useRoute()
const chartRef = ref<HTMLElement | null>(null)
const selectedTable = ref<string>('')
const direction = ref('both')
const depth = ref(3)
const layoutMode = ref<'horizontal' | 'vertical'>('horizontal')
const selectedNode = ref<DataLineageNode | null>(null)
const tableOptions = ref<TableInfo[]>([])

const typeMap: Record<string, string> = {
  table: '数据表',
  view: '视图',
  task: 'ETL任务',
  api: 'API接口'
}

let svg: any = null
let zoom: any = null
let simulation: any = null

const colorMap: Record<string, string> = {
  table: '#1890ff',
  view: '#13c2c2',
  task: '#faad14',
  api: '#722ed1'
}

function getNodeColor(type: string): string {
  return colorMap[type] || '#1890ff'
}

function renderGraph() {
  try {
    if (!chartRef.value) return
    const container = chartRef.value
    const width = container.clientWidth
    const height = container.clientHeight
    if (width <= 0 || height <= 0) {
      setTimeout(renderGraph, 100)
      return
    }

  d3.select(container).selectAll('*').remove()

  svg = d3.select(container)
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .attr('viewBox', [0, 0, width, height])

  const g = svg.append('g')

  zoom = d3.zoom()
    .scaleExtent([0.2, 3])
    .on('zoom', (event: any) => {
      g.attr('transform', event.transform)
    })

  svg.call(zoom)

  const defs = svg.append('defs')
  Object.keys(colorMap).forEach(type => {
    const gradient = defs.append('linearGradient')
      .attr('id', `grad-${type}`)
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '100%')
    gradient.append('stop').attr('offset', '0%').attr('stop-color', colorMap[type]).attr('stop-opacity', 0.9)
    gradient.append('stop').attr('offset', '100%').attr('stop-color', colorMap[type]).attr('stop-opacity', 0.7)
  })

  defs.append('marker')
    .attr('id', 'arrowhead')
    .attr('viewBox', '-0 -5 10 10')
    .attr('refX', 28)
    .attr('refY', 0)
    .attr('orient', 'auto')
    .attr('markerWidth', 6)
    .attr('markerHeight', 6)
    .append('path')
    .attr('d', 'M 0,-5 L 10,0 L 0,5')
    .attr('fill', '#8c8c8c')

  lineageApi.getGraph().then(lineage => {
    const nodes = lineage.nodes.map(d => ({ ...d }))
    const edges = lineage.edges.map(d => ({ ...d }))

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity

    if (layoutMode.value === 'horizontal') {
      const levelWidth = 240
      const levelNodes: Record<number, DataLineageNode[]> = {}
      nodes.forEach((n: any) => {
        const lvl = n.level || 0
        if (!levelNodes[lvl]) levelNodes[lvl] = []
        levelNodes[lvl].push(n)
      })
      Object.keys(levelNodes).forEach(lvl => {
        const arr = levelNodes[Number(lvl)]
        const maxCount = Math.max(...Object.values(levelNodes).map(a => a.length))
        const spacing = Math.min(height / (maxCount + 1), 100)
        const offsetY = (height - (arr.length + 1) * spacing) / 2
        arr.forEach((n: any, idx: number) => {
          n.x = Number(lvl) * levelWidth
          n.y = (idx + 1) * spacing + offsetY
          minX = Math.min(minX, n.x)
          maxX = Math.max(maxX, n.x)
          minY = Math.min(minY, n.y)
          maxY = Math.max(maxY, n.y)
        })
      })
    } else {
      const levelHeight = 140
      const levelNodes: Record<number, DataLineageNode[]> = {}
      nodes.forEach((n: any) => {
        const lvl = n.level || 0
        if (!levelNodes[lvl]) levelNodes[lvl] = []
        levelNodes[lvl].push(n)
      })
      Object.keys(levelNodes).forEach(lvl => {
        const arr = levelNodes[Number(lvl)]
        const spacing = width / (arr.length + 1)
        arr.forEach((n: any, idx: number) => {
          n.x = (idx + 1) * spacing
          n.y = Number(lvl) * levelHeight + 60
          minX = Math.min(minX, n.x)
          maxX = Math.max(maxX, n.x)
          minY = Math.min(minY, n.y)
          maxY = Math.max(maxY, n.y)
        })
      })
    }

    const centerX = (minX + maxX) / 2
    const centerY = (minY + maxY) / 2
    const graphWidth = maxX - minX
    const graphHeight = maxY - minY
    const scale = Math.min(width / (graphWidth + 300), height / (graphHeight + 200), 1)

    g.attr('transform', `translate(${width / 2 - centerX * scale}, ${height / 2 - centerY * scale}) scale(${scale})`)

    const link = g.append('g')
      .selectAll('line')
      .data(edges)
      .join('line')
      .attr('stroke', '#bfbfbf')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', 1.5)
      .attr('marker-end', 'url(#arrowhead)')

    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .attr('cursor', 'pointer')
      .on('click', (_e: any, d: any) => {
        selectedNode.value = d
      })

    node.append('rect')
      .attr('rx', 8)
      .attr('ry', 8)
      .attr('x', -80)
      .attr('y', -20)
      .attr('width', 160)
      .attr('height', 40)
      .attr('fill', (d: any) => `url(#grad-${d.type})`)
      .attr('stroke', (d: any) => getNodeColor(d.type))
      .attr('stroke-width', 2)

    node.append('text')
      .text((d: any) => d.name.split('.').pop())
      .attr('text-anchor', 'middle')
      .attr('dy', 5)
      .attr('fill', '#fff')
      .attr('font-size', 12)
      .attr('font-weight', 500)
      .each(function(this: any) {
        const text = d3.select(this)
        const nodeData: any = text.datum()
        const fullName = nodeData.name
        if (fullName.length > 18) {
          text.text(fullName.slice(0, 16) + '...')
        }
      })

    link
      .attr('x1', (d: any) => {
        const s = nodes.find((n: any) => n.id === d.source)
        return s?.x || 0
      })
      .attr('y1', (d: any) => {
        const s = nodes.find((n: any) => n.id === d.source)
        return s?.y || 0
      })
      .attr('x2', (d: any) => {
        const t = nodes.find((n: any) => n.id === d.target)
        return t?.x || 0
      })
      .attr('y2', (d: any) => {
        const t = nodes.find((n: any) => n.id === d.target)
        return t?.y || 0
      })
  })
  } catch (e) {
    console.error(e)
    ElMessage.error('渲染血缘图失败，请刷新重试')
  }
}

function zoomIn() {
  if (svg && zoom) svg.transition().duration(300).call(zoom.scaleBy, 1.3)
}

function zoomOut() {
  if (svg && zoom) svg.transition().duration(300).call(zoom.scaleBy, 0.7)
}

function resetView() {
  renderGraph()
}

function toggleLayout() {
  layoutMode.value = layoutMode.value === 'horizontal' ? 'vertical' : 'horizontal'
  nextTick(renderGraph)
}

onMounted(async () => {
  try {
    const res = await tableApi.getList({ pageSize: 100 })
    tableOptions.value = res.list
    if (route.query.table) {
      const t = res.list.find(tbl => tbl.name === route.query.table)
      if (t) selectedTable.value = t.id
    }
    nextTick(renderGraph)
  } catch (e) {
    console.error(e)
    ElMessage.error('加载血缘数据失败')
  }
})
</script>

<style lang="scss" scoped>
.lineage-page {
  padding: 24px;
  height: 100%;
}

.lineage-layout {
  display: flex;
  gap: 20px;
  height: calc(100vh - #{$header-height} - 48px);
}

.lineage-sidebar {
  width: 300px;
  flex-shrink: 0;
  padding: 20px;
  overflow-y: auto;
}

.sidebar-section {
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid $border-color;

  &:last-child {
    border-bottom: none;
    margin-bottom: 0;
  }
}

.filter-item {
  margin-bottom: 16px;

  label {
    display: block;
    font-size: 13px;
    color: $text-secondary;
    margin-bottom: 6px;
  }
}

.legend-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: $text-regular;
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.node-detail {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.node-detail-item {
  display: flex;
  flex-direction: column;

  label {
    font-size: 12px;
    color: $text-secondary;
    margin-bottom: 2px;
  }

  span {
    font-size: 14px;
    font-weight: 500;
    color: $text-primary;
  }
}

.lineage-chart {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
}

.chart-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid $border-color;
}

.chart-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: $text-primary;
}

.chart-actions {
  display: flex;
  gap: 8px;
}

.chart-container {
  flex: 1;
  min-height: 400px;
  background:
    linear-gradient(rgba(0, 0, 0, 0.02) 1px, transparent 1px) 0 0 / 20px 20px,
    linear-gradient(90deg, rgba(0, 0, 0, 0.02) 1px, transparent 1px) 0 0 / 20px 20px;
}
</style>
