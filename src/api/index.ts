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
  mockQualityResults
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
  MetadataSearchResult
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
