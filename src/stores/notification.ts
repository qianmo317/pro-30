import { defineStore } from 'pinia'
import { notificationApi, watchApi } from '@/api'
import type { Notification, WatchedTable, TableInfo } from '@/types'

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    notifications: [] as Notification[],
    unreadCount: 0,
    watchedTables: [] as WatchedTable[],
    notificationPagination: {
      page: 1,
      pageSize: 10,
      total: 0
    }
  }),

  getters: {
    unreadNotifications: (state) => state.notifications.filter(n => !n.isRead),
    isWatching: (state) => (tableId: string) => state.watchedTables.some(w => w.tableId === tableId)
  },

  actions: {
    async loadUnreadCount() {
      try {
        this.unreadCount = await notificationApi.getUnreadCount()
      } catch (e) {
        console.error('加载未读通知数量失败', e)
      }
    },

    async loadNotifications(params: { isRead?: boolean; page?: number; pageSize?: number } = {}) {
      try {
        const res = await notificationApi.getList(params)
        if (params.page === 1 || !params.page) {
          this.notifications = res.list
        } else {
          this.notifications = [...this.notifications, ...res.list]
        }
        this.notificationPagination = {
          page: res.page,
          pageSize: res.pageSize,
          total: res.total
        }
        return res
      } catch (e) {
        console.error('加载通知列表失败', e)
        throw e
      }
    },

    async markAsRead(id: string) {
      try {
        await notificationApi.markAsRead(id)
        const notif = this.notifications.find(n => n.id === id)
        if (notif) {
          notif.isRead = true
        }
        if (this.unreadCount > 0) {
          this.unreadCount--
        }
      } catch (e) {
        console.error('标记已读失败', e)
        throw e
      }
    },

    async markAllAsRead() {
      try {
        await notificationApi.markAllAsRead()
        this.notifications.forEach(n => {
          n.isRead = true
        })
        this.unreadCount = 0
      } catch (e) {
        console.error('全部标记已读失败', e)
        throw e
      }
    },

    async loadWatchedTables() {
      try {
        this.watchedTables = await watchApi.getWatchedTables()
      } catch (e) {
        console.error('加载关注列表失败', e)
        throw e
      }
    },

    async checkIsWatching(tableId: string): Promise<boolean> {
      try {
        return await watchApi.isWatching(tableId)
      } catch (e) {
        console.error('检查关注状态失败', e)
        return this.watchedTables.some(w => w.tableId === tableId)
      }
    },

    async toggleWatch(table: TableInfo): Promise<boolean> {
      try {
        const isWatching = this.watchedTables.some(w => w.tableId === table.id)
        if (isWatching) {
          await watchApi.unwatchTable(table.id)
          this.watchedTables = this.watchedTables.filter(w => w.tableId !== table.id)
          return false
        } else {
          const watched = await watchApi.watchTable(table)
          this.watchedTables.unshift(watched)
          return true
        }
      } catch (e) {
        console.error('切换关注状态失败', e)
        throw e
      }
    }
  },

  persist: {
    key: 'data-asset-notification',
    storage: localStorage,
    paths: ['watchedTables']
  }
})
