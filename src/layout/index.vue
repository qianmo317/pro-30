<template>
  <el-container class="layout-container">
    <el-aside :width="sidebarWidth" class="layout-sidebar">
      <div class="sidebar-logo" @click="$router.push('/')">
        <div class="logo-icon">D</div>
        <transition name="fade">
          <span v-show="!appStore.sidebarCollapsed" class="logo-text">数据资产平台</span>
        </transition>
      </div>
      <el-scrollbar class="sidebar-menu-scroll">
        <el-menu
          :default-active="activeMenu"
          :collapse="appStore.sidebarCollapsed"
          :collapse-transition="false"
          background-color="#001529"
          text-color="#bfcbd9"
          active-text-color="#fff"
          router
        >
          <el-menu-item
            v-for="item in menuItems"
            :key="item.path"
            :index="item.path"
          >
            <el-icon><component :is="item.icon" /></el-icon>
            <template #title>{{ item.title }}</template>
          </el-menu-item>
        </el-menu>
      </el-scrollbar>
    </el-aside>
    <el-container class="layout-main">
      <el-header class="layout-header">
        <div class="header-left">
          <el-icon
            class="collapse-btn"
            :size="20"
            @click="appStore.toggleSidebar()"
          >
            <component :is="appStore.sidebarCollapsed ? 'Expand' : 'Fold'" />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item
              v-for="item in breadcrumbs"
              :key="item.path"
              :to="item.path ? { path: item.path } : undefined"
            >
              {{ item.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-tooltip content="元数据搜索" placement="bottom">
            <el-button text @click="$router.push('/search')">
              <el-icon :size="18"><Search /></el-icon>
            </el-button>
          </el-tooltip>
          <el-popover
            placement="bottom-end"
            :width="360"
            trigger="click"
            popper-class="notification-popover"
            @show="loadNotifications"
          >
            <template #reference>
              <el-badge :value="notificationStore.unreadCount" :hidden="notificationStore.unreadCount === 0" class="header-badge">
                <el-button text>
                  <el-icon :size="18"><Bell /></el-icon>
                </el-button>
              </el-badge>
            </template>
            <div class="notification-dropdown">
              <div class="dropdown-header">
                <span class="dropdown-title">通知消息</span>
                <span class="view-all" @click="goToMessages">查看全部</span>
              </div>
              <div class="dropdown-list" v-loading="notificationLoading">
                <el-empty v-if="recentNotifications.length === 0" description="暂无新消息" :image-size="60" />
                <div
                  v-for="item in recentNotifications"
                  :key="item.id"
                  class="dropdown-item"
                  :class="{ 'unread': !item.isRead }"
                  @click="handleNotificationClick(item)"
                >
                  <div class="item-icon" :class="getIconClass(item.tableChange.changeType)">
                    <el-icon><component :is="getIcon(item.tableChange.changeType)" /></el-icon>
                  </div>
                  <div class="item-content">
                    <div class="item-title">{{ item.tableChange.changeTitle }}</div>
                    <div class="item-desc">{{ item.tableChange.changeDetail }}</div>
                    <div class="item-meta">
                      <span class="item-table">{{ item.tableChange.tableName }}</span>
                      <span class="item-time">{{ formatTime(item.tableChange.changeTime) }}</span>
                    </div>
                  </div>
                  <div v-if="!item.isRead" class="item-dot"></div>
                </div>
              </div>
              <div class="dropdown-footer" v-if="notificationStore.unreadCount > 0">
                <el-button type="primary" link @click="handleMarkAllRead">
                  <el-icon><Check /></el-icon>全部标为已读
                </el-button>
              </div>
            </div>
          </el-popover>
          <el-dropdown @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" class="user-avatar">
                {{ userStore.username?.charAt(0) || 'U' }}
              </el-avatar>
              <span v-if="!appStore.sidebarCollapsed" class="user-name">{{ userStore.username }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>个人中心
                </el-dropdown-item>
                <el-dropdown-item command="settings">
                  <el-icon><Setting /></el-icon>系统设置
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="layout-content">
        <router-view v-slot="{ Component }">
          <transition name="fade-transform" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search, Bell, ArrowDown, User, Setting, SwitchButton,
  Plus, Delete, Edit, PriceTag, Check
} from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { useNotificationStore } from '@/stores/notification'
import type { Notification, ChangeType } from '@/types'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()
const notificationStore = useNotificationStore()

const notificationLoading = ref(false)
const popoverVisible = ref(false)

const recentNotifications = computed(() => 
  notificationStore.notifications.slice(0, 5)
)

const sidebarWidth = computed(() => appStore.sidebarCollapsed ? '64px' : '220px')

const menuItems = computed(() => {
  const routes = router.options.routes.find(r => r.path === '/')?.children || []
  return routes
    .filter(r => !r.meta?.hidden)
    .map(r => ({
      path: '/' + (r.path as string),
      title: r.meta?.title as string,
      icon: r.meta?.icon as string
    }))
})

const activeMenu = computed(() => {
  const path = route.path
  for (const item of menuItems.value) {
    if (path.startsWith(item.path) || path === item.path) {
      return item.path
    }
  }
  return '/dashboard'
})

const breadcrumbs = computed(() => {
  const list: { path: string; title: string }[] = [{ path: '/', title: '首页' }]
  if (route.meta?.title) {
    list.push({ path: route.path, title: route.meta.title as string })
  }
  return list
})

function handleCommand(command: string) {
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      userStore.logout()
      ElMessage.success('已退出登录')
      router.push('/login')
    }).catch(() => {})
  } else if (command === 'profile') {
    ElMessage.info('个人中心功能开发中')
  } else if (command === 'settings') {
    ElMessage.info('系统设置功能开发中')
  }
}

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
  notificationLoading.value = true
  try {
    await notificationStore.loadUnreadCount()
    await notificationStore.loadNotifications({ page: 1, pageSize: 5 })
  } catch (e) {
    console.error('加载通知失败', e)
  } finally {
    notificationLoading.value = false
  }
}

function goToMessages() {
  popoverVisible.value = false
  router.push('/messages')
}

async function handleNotificationClick(item: Notification) {
  if (!item.isRead) {
    try {
      await notificationStore.markAsRead(item.id)
    } catch (e) {
      console.error('标记已读失败', e)
    }
  }
  popoverVisible.value = false
  router.push(`/tables/${item.tableChange.tableId}`)
}

async function handleMarkAllRead() {
  try {
    await notificationStore.markAllAsRead()
    ElMessage.success('已全部标记为已读')
  } catch (e) {
    ElMessage.error('操作失败')
  }
}

onMounted(async () => {
  await notificationStore.loadUnreadCount()
  await notificationStore.loadWatchedTables()
})
</script>

<style lang="scss" scoped>
.layout-container {
  width: 100%;
  height: 100vh;
}

.layout-sidebar {
  background: $sidebar-bg;
  transition: width 0.3s;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.sidebar-logo {
  height: $header-height;
  display: flex;
  align-items: center;
  padding: 0 20px;
  cursor: pointer;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);

  .logo-icon {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: linear-gradient(135deg, $primary-color, #13c2c2);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 20px;
    font-weight: 700;
    flex-shrink: 0;
  }

  .logo-text {
    margin-left: 12px;
    font-size: 16px;
    font-weight: 600;
    color: #fff;
    white-space: nowrap;
  }
}

.sidebar-menu-scroll {
  flex: 1;
}

:deep(.el-menu) {
  border-right: none;
}

:deep(.el-menu-item) {
  height: 50px;
  line-height: 50px;
  margin: 4px 8px;
  border-radius: 6px;

  &:hover {
    background: rgba(255, 255, 255, 0.08) !important;
  }

  &.is-active {
    background: linear-gradient(90deg, rgba($primary-color, 0.9), rgba($primary-color, 0.7)) !important;
  }
}

.layout-main {
  display: flex;
  flex-direction: column;
  background: $content-bg;
  overflow: hidden;
}

.layout-header {
  height: $header-height;
  padding: 0 24px;
  background: $header-bg;
  border-bottom: 1px solid $header-border;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: $shadow-sm;
  z-index: 10;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.collapse-btn {
  cursor: pointer;
  color: $text-regular;
  padding: 6px;
  border-radius: 6px;
  transition: $transition-base;

  &:hover {
    background: $content-bg;
    color: $primary-color;
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-badge {
  :deep(.el-badge__content) {
    top: 6px;
    right: 6px;
  }
}

.user-info {
  display: flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 20px;
  cursor: pointer;
  transition: $transition-base;
  gap: 8px;

  &:hover {
    background: $content-bg;
  }
}

.user-avatar {
  background: linear-gradient(135deg, $primary-color, #13c2c2);
  color: #fff;
}

.user-name {
  font-size: 14px;
  color: $text-regular;
}

.layout-content {
  flex: 1;
  padding: 0;
  overflow: hidden;
  background: $content-bg;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.3s;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-10px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(10px);
}
</style>

<style lang="scss">
.notification-popover {
  padding: 0 !important;

  .notification-dropdown {
    .dropdown-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border-bottom: 1px solid $border-color;

      .dropdown-title {
        font-size: 14px;
        font-weight: 600;
        color: $text-primary;
      }

      .view-all {
        font-size: 13px;
        color: $primary-color;
        cursor: pointer;

        &:hover {
          color: $primary-hover;
        }
      }
    }

    .dropdown-list {
      max-height: 360px;
      overflow-y: auto;
    }

    .dropdown-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 12px 16px;
      cursor: pointer;
      border-bottom: 1px solid $border-color-light;
      position: relative;
      transition: $transition-base;

      &:hover {
        background: $content-bg;
      }

      &.unread {
        background: rgba($primary-color, 0.03);
      }

      &:last-child {
        border-bottom: none;
      }

      .item-icon {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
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

      .item-content {
        flex: 1;
        min-width: 0;
      }

      .item-title {
        font-size: 13px;
        font-weight: 500;
        color: $text-primary;
        margin-bottom: 2px;
      }

      .item-desc {
        font-size: 12px;
        color: $text-regular;
        margin-bottom: 4px;
        line-height: 1.4;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .item-meta {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 11px;
        color: $text-secondary;
      }

      .item-table {
        font-family: monospace;
        color: $primary-color;
      }

      .item-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: $color-danger;
        flex-shrink: 0;
        margin-top: 6px;
      }
    }

    .dropdown-footer {
      padding: 10px 16px;
      border-top: 1px solid $border-color;
      display: flex;
      justify-content: center;

      .el-button {
        font-size: 13px;
      }
    }
  }
}
</style>
