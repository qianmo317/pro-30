import {
  mockTables,
  mockDictTypes,
  mockLineage,
  mockQualityRules,
  mockQualityReport,
  mockTags,
  mockTagCategories,
  mockDashboardStats,
  mockSearch,
  mockQualityResults,
  mockNotifications,
  mockWatchedTables
} from '@/mock'
import type {
  TableInfo,
  DictType,
  DictItem,
  DataLineage,
  QualityRule,
  QualityReport,
  Tag,
  TagCategory,
  DashboardStats,
  PageResult,
  SearchParams,
  MetadataSearchResult,
  Notification,
  WatchedTable
} from '@/types'

function delay<T>(data: T, ms = 300): Promise<T> {
  return new Promise(resolve => setTimeout(() => resolve(data), ms))
}

export const tableApi = {
  getList(params: { database?: string; keyword?: string; page?: number; pageSize?: number } = {}): Promise<PageResult<TableInfo>> {
    const { database, keyword, page = 1, pageSize = 10 } = params
    let list = mockTables
    if (database) list = list.filter(t => t.database === database)
    if (keyword) {
      list = list.filter(t =>
        t.name.toLowerCase().includes(keyword.toLowerCase()) ||
        t.description.includes(keyword)
      )
    }
    const start = (page - 1) * pageSize
    return delay({
      list: list.slice(start, start + pageSize),
      total: list.length,
      page,
      pageSize
    })
  },

  getById(id: string): Promise<TableInfo | null> {
    return delay(mockTables.find(t => t.id === id) || null)
  },

  getDatabases(): Promise<string[]> {
    return delay(Array.from(new Set(mockTables.map(t => t.database))))
  }
}

export const dictApi = {
  getList(params: { keyword?: string; page?: number; pageSize?: number } = {}): Promise<PageResult<DictType>> {
    const { keyword, page = 1, pageSize = 10 } = params
    let list = mockDictTypes
    if (keyword) {
      list = list.filter(d =>
        d.name.includes(keyword) ||
        d.code.includes(keyword) ||
        d.description.includes(keyword)
      )
    }
    const start = (page - 1) * pageSize
    return delay({
      list: list.slice(start, start + pageSize),
      total: list.length,
      page,
      pageSize
    })
  },

  getItems(dictCode: string): Promise<DictItem[]> {
    const dict = mockDictTypes.find(d => d.code === dictCode)
    return delay(dict?.items || [])
  }
}

export const lineageApi = {
  getGraph(tableId?: string): Promise<DataLineage> {
    return delay(mockLineage)
  }
}

export const qualityApi = {
  getRules(params: { keyword?: string; page?: number; pageSize?: number } = {}): Promise<PageResult<QualityRule>> {
    const { keyword, page = 1, pageSize = 10 } = params
    let list = mockQualityRules
    if (keyword) {
      list = list.filter(r => r.name.includes(keyword) || r.tableName.includes(keyword))
    }
    const start = (page - 1) * pageSize
    return delay({
      list: list.slice(start, start + pageSize),
      total: list.length,
      page,
      pageSize
    })
  },

  getReport(): Promise<QualityReport> {
    return delay(mockQualityReport)
  },

  getResults(): Promise<typeof mockQualityResults> {
    return delay(mockQualityResults)
  }
}

export const tagApi = {
  getCategories(): Promise<TagCategory[]> {
    return delay(mockTagCategories)
  },

  getList(params: { category?: string; keyword?: string; page?: number; pageSize?: number } = {}): Promise<PageResult<Tag>> {
    const { category, keyword, page = 1, pageSize = 10 } = params
    let list = mockTags
    if (category) list = list.filter(t => t.category === category)
    if (keyword) {
      list = list.filter(t => t.name.includes(keyword) || t.description.includes(keyword))
    }
    const start = (page - 1) * pageSize
    return delay({
      list: list.slice(start, start + pageSize),
      total: list.length,
      page,
      pageSize
    })
  },

  getAllTags(): Promise<Tag[]> {
    return delay(mockTags)
  }
}

export const searchApi = {
  search(params: SearchParams): Promise<PageResult<MetadataSearchResult>> {
    return delay(mockSearch(params))
  }
}

export const dashboardApi = {
  getStats(): Promise<DashboardStats> {
    return delay(mockDashboardStats)
  }
}

export const notificationApi = {
  getList(params: { isRead?: boolean; page?: number; pageSize?: number } = {}): Promise<PageResult<Notification>> {
    const { isRead, page = 1, pageSize = 10 } = params
    let list = [...mockNotifications].sort((a, b) => 
      new Date(b.createTime).getTime() - new Date(a.createTime).getTime()
    )
    if (isRead !== undefined) {
      list = list.filter(n => n.isRead === isRead)
    }
    const start = (page - 1) * pageSize
    return delay({
      list: list.slice(start, start + pageSize),
      total: list.length,
      page,
      pageSize
    })
  },

  getUnreadCount(): Promise<number> {
    return delay(mockNotifications.filter(n => !n.isRead).length)
  },

  markAsRead(id: string): Promise<boolean> {
    const notif = mockNotifications.find(n => n.id === id)
    if (notif) {
      notif.isRead = true
      notif.readTime = new Date().toISOString().replace('T', ' ').slice(0, 19)
    }
    return delay(true)
  },

  markAllAsRead(): Promise<boolean> {
    mockNotifications.forEach(n => {
      if (!n.isRead) {
        n.isRead = true
        n.readTime = new Date().toISOString().replace('T', ' ').slice(0, 19)
      }
    })
    return delay(true)
  },

  getById(id: string): Promise<Notification | null> {
    return delay(mockNotifications.find(n => n.id === id) || null)
  }
}

export const watchApi = {
  getWatchedTables(): Promise<WatchedTable[]> {
    return delay([...mockWatchedTables])
  },

  isWatching(tableId: string): Promise<boolean> {
    return delay(mockWatchedTables.some(w => w.tableId === tableId))
  },

  watchTable(table: TableInfo): Promise<WatchedTable> {
    const existing = mockWatchedTables.find(w => w.tableId === table.id)
    if (existing) return delay(existing)
    
    const watched: WatchedTable = {
      id: `watch_${Date.now()}`,
      tableId: table.id,
      tableName: table.name,
      database: table.database,
      schema: table.schema,
      description: table.description,
      watchTime: new Date().toISOString().replace('T', ' ').slice(0, 19)
    }
    mockWatchedTables.unshift(watched)
    return delay(watched)
  },

  unwatchTable(tableId: string): Promise<boolean> {
    const idx = mockWatchedTables.findIndex(w => w.tableId === tableId)
    if (idx >= 0) {
      mockWatchedTables.splice(idx, 1)
      return delay(true)
    }
    return delay(false)
  }
}
