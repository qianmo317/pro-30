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
          <el-tooltip content="通知" placement="bottom">
            <el-badge :value="3" class="header-badge">
              <el-button text>
                <el-icon :size="18"><Bell /></el-icon>
              </el-button>
            </el-badge>
          </el-tooltip>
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
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search, Bell, ArrowDown, User, Setting, SwitchButton
} from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()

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
