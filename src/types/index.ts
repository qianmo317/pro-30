export interface User {
  id: string
  username: string
  nickname: string
  avatar: string
  role: string
  email: string
  department: string
}

export interface LoginForm {
  username: string
  password: string
  remember?: boolean
}

export interface LoginResponse {
  token: string
  user: User
}

export interface TableInfo {
  id: string
  name: string
  database: string
  schema: string
  description: string
  owner: string
  rows: number
  size: string
  createTime: string
  updateTime: string
  tags: string[]
  status: 'active' | 'inactive' | 'archived'
  columns: ColumnInfo[]
}

export interface ColumnInfo {
  id: string
  name: string
  type: string
  nullable: boolean
  primaryKey: boolean
  description: string
  defaultValue?: string
}

export interface FavoriteItem {
  id: string
  name: string
  database: string
  schema: string
  description: string
  owner: string
  rows: number
  updateTime: string
  status: 'active' | 'inactive' | 'archived'
  tags: string[]
}

export interface DictItem {
  id: string
  dictCode: string
  dictName: string
  itemCode: string
  itemName: string
  sort: number
  enabled: boolean
  remark?: string
}

export interface DictType {
  id: string
  code: string
  name: string
  description: string
  enabled: boolean
  createTime: string
  items: DictItem[]
}

export interface DataLineageNode {
  id: string
  name: string
  type: 'table' | 'view' | 'task' | 'api'
  database?: string
  level?: number
}

export interface DataLineageEdge {
  id: string
  source: string
  target: string
  label?: string
}

export interface DataLineage {
  nodes: DataLineageNode[]
  edges: DataLineageEdge[]
}

export interface QualityRule {
  id: string
  name: string
  type: 'completeness' | 'uniqueness' | 'accuracy' | 'consistency' | 'timeliness'
  tableName: string
  columnName?: string
  expression: string
  threshold: number
  enabled: boolean
}

export interface QualityResult {
  id: string
  ruleId: string
  ruleName: string
  tableName: string
  score: number
  totalCount: number
  passCount: number
  failCount: number
  executeTime: string
  status: 'success' | 'warning' | 'failed'
}

export interface QualityReport {
  overallScore: number
  totalRules: number
  passRules: number
  warningRules: number
  failedRules: number
  results: QualityResult[]
}

export interface Tag {
  id: string
  name: string
  color: string
  category: string
  description: string
  useCount: number
  createTime: string
}

export interface TagCategory {
  id: string
  name: string
  description: string
  color: string
  tagCount: number
}

export interface MetadataSearchResult {
  id: string
  type: 'table' | 'column' | 'dict' | 'api'
  name: string
  database?: string
  description: string
  tags: string[]
  score: number
  highlight?: string
}

export interface SearchParams {
  keyword: string
  type?: string
  database?: string
  tag?: string
  page: number
  pageSize: number
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface DashboardStats {
  totalTables: number
  totalColumns: number
  totalTags: number
  qualityScore: number
  tableGrowth: number
  qualityTrend: number
  recentUpdates: number
  activeUsers: number
}

export type ChangeType = 'column_add' | 'column_remove' | 'column_modify' | 'table_modify' | 'tag_change'

export interface ColumnChangeDetail {
  columnName: string
  oldValue?: string
  newValue?: string
  field: 'name' | 'type' | 'nullable' | 'description' | 'defaultValue'
}

export interface TableChangeDetail {
  field: 'name' | 'description' | 'owner' | 'status'
  oldValue?: string
  newValue?: string
}

export interface TagChangeDetail {
  action: 'add' | 'remove'
  tag: string
}

export interface TableChange {
  id: string
  tableId: string
  tableName: string
  database: string
  schema: string
  changeType: ChangeType
  changeTitle: string
  changeDetail: string
  detailData: ColumnChangeDetail | TableChangeDetail | TagChangeDetail
  impactScope: string[]
  changeTime: string
  operator: string
}

export interface Notification {
  id: string
  userId: string
  changeId: string
  tableChange: TableChange
  isRead: boolean
  readTime?: string
  createTime: string
}

export interface WatchedTable {
  id: string
  tableId: string
  tableName: string
  database: string
  schema: string
  description: string
  watchTime: string
}
