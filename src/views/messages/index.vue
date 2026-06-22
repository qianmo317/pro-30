<template>
  <div class="page-container messages-page">
    <div class="card messages-header">
      <div class="flex-between">
        <div>
          <h2 class="page-title">消息中心</h2>
          <p class="page-subtitle">共 {{ notificationStore.notificationPagination.total }} 条消息，{{ notificationStore.unreadCount }} 条未读</p>
        </div>
        <div class="header-actions">
          <el-radio-group v-model="filterType" size="default" @change="handleFilterChange">
            <el-radio-button value="all">全部</el-radio-button>
            <el-radio-button value="unread">未读</el-radio-button>
            <el-radio-button value="read">已读</el-radio-button>
          </el-radio-group>
          <el-button 
            type="primary" 
            :disabled="notificationStore.unreadCount === 0"
            @click="handleMarkAllRead"
            class="ml-12"
          >
            <el-icon><Check /></el-icon>全部标为已读
          </el-button>
        </div>
      </div>
    </div>

    <div class="messages-content">
      <div class="messages-list card">
        <div v-loading="loading" class="list-wrapper">
          <div v-if="notificationList.length === 0" class="empty-state">
            <el-empty description="暂无消息" />
          </div>
          <div
            v-for="item in notificationList"
            :key="item.id"
            class="message-item"
            :class="{ 'unread': !item.isRead }"
            @click="handleItemClick(item)"
          >
            <div class="message-icon" :class="getIconClass(item.tableChange.changeType)">
              <el-icon><component :is="getIcon(item.tableChange.changeType)" /></el-icon>
            </div>
            <div class="message-content">
              <div class="message-header">
                <span class="message-title">{{ item.tableChange.changeTitle }}</span>
                <span class="message-time">{{ formatTime(item.tableChange.changeTime) }}</span>
              </div>
              <div class="message-desc">{{ item.tableChange.changeDetail }}</div>
              <div class="message-meta">
                <el-tag size="small" type="info" effect="plain">
                  {{ item.tableChange.database }}.{{ item.tableChange.tableName }}
                </el-tag>
                <span class="operator">操作人：{{ item.tableChange.operator }}</span>
              </div>
            </div>
            <div v-if="!item.isRead" class="unread-dot"></div>
          </div>
        </div>

        <div v-if="notificationStore.notificationPagination.total > 0" class="pagination-wrapper">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50]"
            :total="notificationStore.notificationPagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            background
            @size-change="loadNotifications"
            @current-change="loadNotifications"
          />
        </div>
      </div>

      <div class="message-detail card" v-if="selectedNotification">
        <div class="detail-header">
          <h3 class="detail-title">{{ selectedNotification.tableChange.changeTitle }}</h3>
          <div class="detail-time">
            <el-icon><Clock /></el-icon>
            {{ selectedNotification.tableChange.changeTime }}
          </div>
        </div>

        <div class="detail-body">
          <div class="detail-section">
            <div class="section-label">变更内容</div>
            <div class="section-content">
              <div class="change-description">{{ selectedNotification.tableChange.changeDetail }}</div>
              <div class="change-detail-box" v-if="hasDetailData">
                <div class="detail-row" v-if="isColumnChange">
                  <span class="detail-label">字段名：</span>
                  <span class="detail-value">{{ (selectedNotification.tableChange.detailData as any).columnName }}</span>
                </div>
                <div class="detail-row" v-if="isColumnChange && (selectedNotification.tableChange.detailData as any).field">
                  <span class="detail-label">变更字段：</span>
                  <span class="detail-value">{{ getFieldLabel((selectedNotification.tableChange.detailData as any).field) }}</span>
                </div>
                <div class="detail-row" v-if="(selectedNotification.tableChange.detailData as any).oldValue">
                  <span class="detail-label">原值：</span>
                  <span class="detail-value old-value">{{ (selectedNotification.tableChange.detailData as any).oldValue }}</span>
                </div>
                <div class="detail-row" v-if="(selectedNotification.tableChange.detailData as any).newValue">
                  <span class="detail-label">新值：</span>
                  <span class="detail-value new-value">{{ (selectedNotification.tableChange.detailData as any).newValue }}</span>
                </div>
                <div class="detail-row" v-if="isTagChange">
                  <span class="detail-label">操作：</span>
                  <span class="detail-value">
                    {{ (selectedNotification.tableChange.detailData as any).action === 'add' ? '添加' : '移除' }}
                  </span>
                </div>
                <div class="detail-row" v-if="isTagChange">
                  <span class="detail-label">标签：</span>
                  <el-tag size="small" type="warning">
                    {{ (selectedNotification.tableChange.detailData as any).tag }}
                  </el-tag>
                </div>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <div class="section-label">影响范围</div>
            <div class="section-content">
              <div class="impact-list">
                <el-tag
                  v-for="(item, idx) in selectedNotification.tableChange.impactScope"
                  :key="idx"
                  size="small"
                  type="info"
                  effect="light"
                  class="impact-tag"
                >
                  <el-icon style="margin-right: 4px"><Connection /></el-icon>
                  {{ item }}
                </el-tag>
              </div>
            </div>
          </div>

          <div class="detail-section">
            <div class="section-label">变更类型</div>
            <div class="section-content">
              <el-tag :type="getTagType(selectedNotification.tableChange.changeType)" effect="light">
                {{ getChangeTypeLabel(selectedNotification.tableChange.changeType) }}
              </el-tag>
            </div>
          </div>

          <div class="detail-section">
            <div class="section-label">操作信息</div>
            <div class="section-content">
              <div class="operator-info">
                <el-avatar :size="36" class="operator-avatar">
                  {{ selectedNotification.tableChange.operator?.charAt(0) }}
                </el-avatar>
                <div>
                  <div class="operator-name">{{ selectedNotification.tableChange.operator }}</div>
                  <div class="operator-time">于 {{ selectedNotification.tableChange.changeTime }} 执行操作</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="detail-footer">
          <el-button @click="goToTable">查看数据表</el-button>
        </div>
      </div>

      <div class="message-detail card empty-detail" v-else>
        <el-empty description="请选择一条消息查看详情" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Bell, Plus, Delete, Edit, PriceTag, Check, Clock, Connection
} from '@element-plus/icons-vue'
import { useNotificationStore } from '@/stores/notification'
import type { Notification, ChangeType } from '@/types'

const router = useRouter()
const notificationStore = useNotificationStore()

const loading = ref(false)
const filterType = ref<'all' | 'unread' | 'read'>('all')
const selectedNotification = ref<Notification | null>(null)

const pagination = ref({
  page: 1,
  pageSize: 10
})

const notificationList = computed(() => notificationStore.notifications)

const isColumnChange = computed(() => 
  selectedNotification.value && 
  ['column_add', 'column_remove', 'column_modify'].includes(selectedNotification.value.tableChange.changeType)
)

const isTagChange = computed(() => 
  selectedNotification.value?.tableChange.changeType === 'tag_change'
)

const hasDetailData = computed(() => 
  selectedNotification.value && selectedNotification.value.tableChange.detailData
)

function getIcon(type: ChangeType) {
  const iconMap: Record<ChangeType, any> = {
    column_add: Plus,
    column_remove: Delete,
    column_modify: Edit,
    table_modify: Edit,
    tag_change: PriceTag
  }
  return iconMap[type] || Bell
}

function getIconClass(type: ChangeType) {
  const classMap: Record<ChangeType, string> = {
    column_add: 'icon-add',
    column_remove: 'icon-delete',
    column_modify: 'icon-modify',
    table_modify: 'icon-modify',
    tag_change: 'icon-tag'
  }
  return classMap[type] || 'icon-default'
}

function getChangeTypeLabel(type: ChangeType): string {
  const labelMap: Record<ChangeType, string> = {
    column_add: '新增字段',
    column_remove: '删除字段',
    column_modify: '修改字段',
    table_modify: '修改表',
    tag_change: '标签变更'
  }
  return labelMap[type] || '变更'
}

function getTagType(type: ChangeType): 'success' | 'danger' | 'warning' | 'primary' | 'info' {
  const typeMap: Record<ChangeType, 'success' | 'danger' | 'warning' | 'primary' | 'info'> = {
    column_add: 'success',
    column_remove: 'danger',
    column_modify: 'warning',
    table_modify: 'primary',
    tag_change: 'info'
  }
  return typeMap[type] || 'info'
}

function getFieldLabel(field: string): string {
  const labelMap: Record<string, string> = {
    name: '名称',
    type: '类型',
    nullable: '是否可空',
    description: '描述',
    defaultValue: '默认值'
  }
  return labelMap[field] || field
}

function formatTime(time: string): string {
  const now = new Date()
  const target = new Date(time)
  const diff = now.getTime() - target.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`
  return time
}

async function loadNotifications() {
  loading.value = true
  try {
    await notificationStore.loadNotifications({
      isRead: filterType.value === 'all' ? undefined : filterType.value === 'read',
      page: pagination.value.page,
      pageSize: pagination.value.pageSize
    })
  } catch (e) {
    ElMessage.error('加载消息列表失败')
  } finally {
    loading.value = false
  }
}

async function handleFilterChange() {
  pagination.value.page = 1
  await loadNotifications()
}

async function handleItemClick(item: Notification) {
  selectedNotification.value = item
  if (!item.isRead) {
    try {
      await notificationStore.markAsRead(item.id)
    } catch (e) {
      console.error('标记已读失败', e)
    }
  }
}

async function handleMarkAllRead() {
  try {
    await notificationStore.markAllAsRead()
    ElMessage.success('已全部标记为已读')
  } catch (e) {
    ElMessage.error('操作失败')
  }
}

function goToTable() {
  if (selectedNotification.value) {
    router.push(`/tables/${selectedNotification.value.tableChange.tableId}`)
  }
}

onMounted(async () => {
  await notificationStore.loadUnreadCount()
  await loadNotifications()
})
</script>

<style lang="scss" scoped>
.messages-page {
  .messages-header {
    margin-bottom: 16px;
    padding: 20px 24px;
  }

  .page-title {
    font-size: 20px;
    font-weight: 600;
    color: $text-primary;
    margin: 0 0 4px 0;
  }

  .page-subtitle {
    font-size: 13px;
    color: $text-secondary;
    margin: 0;
  }

  .header-actions {
    display: flex;
    align-items: center;
  }

  .ml-12 {
    margin-left: 12px;
  }

  .messages-content {
    display: flex;
    gap: 16px;
    height: calc(100vh - 240px);
  }

  .messages-list {
    width: 480px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .list-wrapper {
      flex: 1;
      overflow-y: auto;
    }

    .empty-state {
      padding: 60px 0;
    }
  }

  .message-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 16px 20px;
    cursor: pointer;
    border-bottom: 1px solid $border-color;
    position: relative;
    transition: $transition-base;

    &:hover {
      background: $content-bg;
    }

    &.unread {
      background: rgba($primary-color, 0.03);
    }

    .message-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      flex-shrink: 0;

      &.icon-add {
        background: rgba($color-success, 0.1);
        color: $color-success;
      }

      &.icon-delete {
        background: rgba($color-danger, 0.1);
        color: $color-danger;
      }

      &.icon-modify {
        background: rgba($color-warning, 0.1);
        color: $color-warning;
      }

      &.icon-tag {
        background: rgba($primary-color, 0.1);
        color: $primary-color;
      }

      &.icon-default {
        background: rgba($text-secondary, 0.1);
        color: $text-secondary;
      }
    }

    .message-content {
      flex: 1;
      min-width: 0;
    }

    .message-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 6px;
    }

    .message-title {
      font-size: 14px;
      font-weight: 500;
      color: $text-primary;
    }

    .message-time {
      font-size: 12px;
      color: $text-secondary;
      flex-shrink: 0;
      margin-left: 12px;
    }

    .message-desc {
      font-size: 13px;
      color: $text-regular;
      margin-bottom: 8px;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .message-meta {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .operator {
      font-size: 12px;
      color: $text-secondary;
    }

    .unread-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: $color-danger;
      flex-shrink: 0;
    }
  }

  .pagination-wrapper {
    padding: 16px 20px;
    border-top: 1px solid $border-color;
    display: flex;
    justify-content: center;
  }

  .message-detail {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    &.empty-detail {
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }

  .detail-header {
    padding: 20px 24px;
    border-bottom: 1px solid $border-color;

    .detail-title {
      font-size: 18px;
      font-weight: 600;
      color: $text-primary;
      margin: 0 0 8px 0;
    }

    .detail-time {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: $text-secondary;
    }
  }

  .detail-body {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
  }

  .detail-section {
    margin-bottom: 28px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .section-label {
    font-size: 13px;
    color: $text-secondary;
    margin-bottom: 10px;
    font-weight: 500;
  }

  .section-content {
    padding: 16px;
    background: $content-bg;
    border-radius: 8px;
  }

  .change-description {
    font-size: 14px;
    color: $text-primary;
    margin-bottom: 12px;
    line-height: 1.6;
  }

  .change-detail-box {
    padding: 12px 16px;
    background: #fff;
    border-radius: 6px;
    border: 1px solid $border-color;
  }

  .detail-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .detail-label {
    font-size: 13px;
    color: $text-secondary;
    width: 80px;
    flex-shrink: 0;
  }

  .detail-value {
    font-size: 13px;
    color: $text-primary;
    font-family: monospace;

    &.old-value {
      color: $color-danger;
      text-decoration: line-through;
    }

    &.new-value {
      color: $color-success;
    }
  }

  .impact-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .impact-tag {
    display: inline-flex;
    align-items: center;
  }

  .operator-info {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .operator-avatar {
    background: linear-gradient(135deg, $primary-color, #13c2c2);
    color: #fff;
  }

  .operator-name {
    font-size: 14px;
    font-weight: 500;
    color: $text-primary;
    margin-bottom: 2px;
  }

  .operator-time {
    font-size: 12px;
    color: $text-secondary;
  }

  .detail-footer {
    padding: 16px 24px;
    border-top: 1px solid $border-color;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
