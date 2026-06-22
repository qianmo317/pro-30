import type {
  TableInfo,
  DictType,
  DictItem,
  DataLineage,
  QualityRule,
  QualityResult,
  QualityReport,
  Tag,
  TagCategory,
  MetadataSearchResult,
  DashboardStats,
  PageResult,
  SearchParams,
  TableChange,
  Notification,
  WatchedTable
} from '@/types'

const mockDatabases = ['ods', 'dwd', 'dws', 'ads', 'dim']

const tableNames = [
  'user_info', 'order_info', 'order_detail', 'product_info', 'category_info',
  'payment_record', 'log_behavior', 'user_login', 'supplier_info', 'inventory',
  'sales_daily', 'customer_feedback', 'marketing_campaign', 'delivery_record',
  'product_review', 'user_address', 'shopping_cart', 'coupon', 'refund_order',
  'visit_statistics'
]

const columnTypes = ['varchar(255)', 'int', 'bigint', 'decimal(18,2)', 'datetime', 'text', 'tinyint', 'timestamp']

const tags = ['核心数据', '敏感数据', '待治理', '已归档', '统计报表', '实时数据', '历史数据', '主数据']

function genColumns(tableName: string) {
  const columns = []
  const baseColumns = [
    { name: 'id', type: 'bigint', nullable: false, primaryKey: true, description: '主键ID' },
    { name: 'create_time', type: 'datetime', nullable: false, primaryKey: false, description: '创建时间' },
    { name: 'update_time', type: 'datetime', nullable: true, primaryKey: false, description: '更新时间' },
    { name: 'is_deleted', type: 'tinyint', nullable: false, primaryKey: false, description: '是否删除', defaultValue: '0' }
  ]
  const extraColumnNames = {
    user_info: ['username', 'nickname', 'phone', 'email', 'gender', 'birthday', 'avatar_url', 'status'],
    order_info: ['order_no', 'user_id', 'total_amount', 'pay_amount', 'status', 'pay_time', 'address', 'remark'],
    order_detail: ['order_id', 'product_id', 'product_name', 'price', 'quantity', 'subtotal'],
    product_info: ['product_name', 'category_id', 'price', 'stock', 'description', 'image_url', 'brand_id', 'status'],
    category_info: ['category_name', 'parent_id', 'sort', 'level', 'icon'],
    payment_record: ['order_id', 'pay_no', 'pay_type', 'amount', 'status', 'pay_time'],
    log_behavior: ['user_id', 'action', 'target_type', 'target_id', 'ip', 'user_agent'],
    user_login: ['user_id', 'login_ip', 'login_time', 'device', 'status'],
    supplier_info: ['supplier_name', 'contact', 'phone', 'address', 'credit_level', 'status'],
    inventory: ['product_id', 'warehouse_id', 'quantity', 'safe_quantity', 'update_time'],
    sales_daily: ['stat_date', 'product_id', 'sales_qty', 'sales_amount', 'profit'],
    customer_feedback: ['user_id', 'order_id', 'type', 'content', 'status', 'reply'],
    marketing_campaign: ['campaign_name', 'start_time', 'end_time', 'budget', 'status', 'target_user'],
    delivery_record: ['order_id', 'delivery_no', 'carrier', 'delivery_time', 'status'],
    product_review: ['product_id', 'user_id', 'rating', 'content', 'images', 'status'],
    user_address: ['user_id', 'receiver', 'phone', 'province', 'city', 'district', 'detail', 'is_default'],
    shopping_cart: ['user_id', 'product_id', 'quantity', 'add_time'],
    coupon: ['coupon_name', 'type', 'discount_value', 'min_amount', 'start_time', 'end_time', 'total_count', 'used_count'],
    refund_order: ['order_id', 'refund_no', 'refund_amount', 'reason', 'status', 'apply_time', 'process_time'],
    visit_statistics: ['stat_date', 'page_views', 'unique_visitors', 'bounce_rate', 'avg_duration']
  } as Record<string, string[]>

  const extras = extraColumnNames[tableName] || ['field1', 'field2', 'field3']
  extras.forEach(name => {
    baseColumns.splice(baseColumns.length - 1, 0, {
      name,
      type: columnTypes[Math.floor(Math.random() * columnTypes.length)],
      nullable: Math.random() > 0.3,
      primaryKey: false,
      description: `${name}字段`
    })
  })

  return baseColumns.map((col, idx) => ({
    id: `col_${tableName}_${idx}`,
    ...col
  }))
}

export const mockTables: TableInfo[] = tableNames.map((name, idx) => {
  const db = mockDatabases[idx % mockDatabases.length]
  return {
    id: `tbl_${idx + 1}`,
    name,
    database: db,
    schema: db,
    description: `${name}表，存储${name.replace(/_/g, '')}相关数据`,
    owner: ['张三', '李四', '王五', '赵六', '钱七'][idx % 5],
    rows: Math.floor(Math.random() * 10000000) + 1000,
    size: `${(Math.random() * 500 + 10).toFixed(2)} MB`,
    createTime: `2024-0${(idx % 9) + 1}-${String((idx % 28) + 1).padStart(2, '0')} 10:00:00`,
    updateTime: `2024-1${(idx % 2) + 0}-${String((idx % 28) + 1).padStart(2, '0')} 15:30:00`,
    tags: [tags[idx % tags.length], tags[(idx + 3) % tags.length]].slice(0, Math.random() > 0.5 ? 2 : 1),
    status: (['active', 'active', 'active', 'inactive', 'archived'] as const)[idx % 5],
    columns: genColumns(name)
  }
})

export const mockDictTypes: DictType[] = [
  {
    id: 'dict_1',
    code: 'user_status',
    name: '用户状态',
    description: '用户账户状态字典',
    enabled: true,
    createTime: '2024-01-15 09:00:00',
    items: [
      { id: 'item_1', dictCode: 'user_status', dictName: '用户状态', itemCode: '0', itemName: '正常', sort: 1, enabled: true },
      { id: 'item_2', dictCode: 'user_status', dictName: '用户状态', itemCode: '1', itemName: '冻结', sort: 2, enabled: true },
      { id: 'item_3', dictCode: 'user_status', dictName: '用户状态', itemCode: '2', itemName: '注销', sort: 3, enabled: false }
    ]
  },
  {
    id: 'dict_2',
    code: 'order_status',
    name: '订单状态',
    description: '订单流程状态字典',
    enabled: true,
    createTime: '2024-01-15 10:30:00',
    items: [
      { id: 'item_4', dictCode: 'order_status', dictName: '订单状态', itemCode: '0', itemName: '待支付', sort: 1, enabled: true },
      { id: 'item_5', dictCode: 'order_status', dictName: '订单状态', itemCode: '1', itemName: '已支付', sort: 2, enabled: true },
      { id: 'item_6', dictCode: 'order_status', dictName: '订单状态', itemCode: '2', itemName: '已发货', sort: 3, enabled: true },
      { id: 'item_7', dictCode: 'order_status', dictName: '订单状态', itemCode: '3', itemName: '已完成', sort: 4, enabled: true },
      { id: 'item_8', dictCode: 'order_status', dictName: '订单状态', itemCode: '4', itemName: '已取消', sort: 5, enabled: true }
    ]
  },
  {
    id: 'dict_3',
    code: 'pay_type',
    name: '支付方式',
    description: '支付方式类型字典',
    enabled: true,
    createTime: '2024-01-20 14:00:00',
    items: [
      { id: 'item_9', dictCode: 'pay_type', dictName: '支付方式', itemCode: '1', itemName: '微信支付', sort: 1, enabled: true },
      { id: 'item_10', dictCode: 'pay_type', dictName: '支付方式', itemCode: '2', itemName: '支付宝', sort: 2, enabled: true },
      { id: 'item_11', dictCode: 'pay_type', dictName: '支付方式', itemCode: '3', itemName: '银行卡', sort: 3, enabled: true }
    ]
  },
  {
    id: 'dict_4',
    code: 'data_level',
    name: '数据分级',
    description: '数据安全分级字典',
    enabled: true,
    createTime: '2024-02-01 11:00:00',
    items: [
      { id: 'item_12', dictCode: 'data_level', dictName: '数据分级', itemCode: 'L1', itemName: '公开数据', sort: 1, enabled: true },
      { id: 'item_13', dictCode: 'data_level', dictName: '数据分级', itemCode: 'L2', itemName: '内部数据', sort: 2, enabled: true },
      { id: 'item_14', dictCode: 'data_level', dictName: '数据分级', itemCode: 'L3', itemName: '敏感数据', sort: 3, enabled: true },
      { id: 'item_15', dictCode: 'data_level', dictName: '数据分级', itemCode: 'L4', itemName: '核心数据', sort: 4, enabled: true }
    ]
  },
  {
    id: 'dict_5',
    code: 'gender',
    name: '性别',
    description: '性别字典',
    enabled: true,
    createTime: '2024-01-10 09:00:00',
    items: [
      { id: 'item_16', dictCode: 'gender', dictName: '性别', itemCode: '0', itemName: '未知', sort: 1, enabled: true },
      { id: 'item_17', dictCode: 'gender', dictName: '性别', itemCode: '1', itemName: '男', sort: 2, enabled: true },
      { id: 'item_18', dictCode: 'gender', dictName: '性别', itemCode: '2', itemName: '女', sort: 3, enabled: true }
    ]
  }
]

export const mockLineage: DataLineage = {
  nodes: [
    { id: 'ods_user_info', name: 'ods.ods_user_info', type: 'table', database: 'ods', level: 0 },
    { id: 'ods_order_info', name: 'ods.ods_order_info', type: 'table', database: 'ods', level: 0 },
    { id: 'ods_product_info', name: 'ods.ods_product_info', type: 'table', database: 'ods', level: 0 },
    { id: 'ods_order_detail', name: 'ods.ods_order_detail', type: 'table', database: 'ods', level: 0 },
    { id: 'dwd_user_info', name: 'dwd.dwd_user_info', type: 'table', database: 'dwd', level: 1 },
    { id: 'dwd_order_detail', name: 'dwd.dwd_order_detail', type: 'view', database: 'dwd', level: 1 },
    { id: 'dwd_product_info', name: 'dwd.dwd_product_info', type: 'table', database: 'dwd', level: 1 },
    { id: 'dws_user_order', name: 'dws.dws_user_order', type: 'table', database: 'dws', level: 2 },
    { id: 'dws_sales_stat', name: 'dws.dws_sales_stat', type: 'table', database: 'dws', level: 2 },
    { id: 'ads_sales_report', name: 'ads.ads_sales_report', type: 'table', database: 'ads', level: 3 },
    { id: 'ads_user_profile', name: 'ads.ads_user_profile', type: 'table', database: 'ads', level: 3 },
    { id: 'etl_user_dwd', name: 'ETL - 用户明细层', type: 'task', level: 1 },
    { id: 'etl_order_dwd', name: 'ETL - 订单明细层', type: 'task', level: 1 },
    { id: 'etl_dws_agg', name: 'ETL - 汇总层', type: 'task', level: 2 },
    { id: 'etl_ads_report', name: 'ETL - 应用层报表', type: 'task', level: 3 },
    { id: 'api_sales', name: 'API - 销售数据接口', type: 'api', level: 4 }
  ],
  edges: [
    { id: 'e1', source: 'ods_user_info', target: 'etl_user_dwd' },
    { id: 'e2', source: 'etl_user_dwd', target: 'dwd_user_info' },
    { id: 'e3', source: 'ods_order_info', target: 'etl_order_dwd' },
    { id: 'e4', source: 'ods_order_detail', target: 'etl_order_dwd' },
    { id: 'e5', source: 'ods_product_info', target: 'etl_order_dwd' },
    { id: 'e6', source: 'etl_order_dwd', target: 'dwd_order_detail' },
    { id: 'e7', source: 'ods_product_info', target: 'dwd_product_info' },
    { id: 'e8', source: 'dwd_user_info', target: 'etl_dws_agg' },
    { id: 'e9', source: 'dwd_order_detail', target: 'etl_dws_agg' },
    { id: 'e10', source: 'dwd_product_info', target: 'etl_dws_agg' },
    { id: 'e11', source: 'etl_dws_agg', target: 'dws_user_order' },
    { id: 'e12', source: 'etl_dws_agg', target: 'dws_sales_stat' },
    { id: 'e13', source: 'dws_user_order', target: 'etl_ads_report' },
    { id: 'e14', source: 'dws_sales_stat', target: 'etl_ads_report' },
    { id: 'e15', source: 'etl_ads_report', target: 'ads_sales_report' },
    { id: 'e16', source: 'dws_user_order', target: 'ads_user_profile' },
    { id: 'e17', source: 'ads_sales_report', target: 'api_sales' }
  ]
}

export const mockQualityRules: QualityRule[] = [
  { id: 'qr_1', name: '用户表ID非空校验', type: 'completeness', tableName: 'user_info', columnName: 'id', expression: 'id IS NOT NULL', threshold: 100, enabled: true },
  { id: 'qr_2', name: '用户名唯一性校验', type: 'uniqueness', tableName: 'user_info', columnName: 'username', expression: 'COUNT(DISTINCT username) = COUNT(*)', threshold: 99, enabled: true },
  { id: 'qr_3', name: '手机号格式校验', type: 'accuracy', tableName: 'user_info', columnName: 'phone', expression: 'phone REGEXP "^1[3-9]\\\\d{9}$"', threshold: 95, enabled: true },
  { id: 'qr_4', name: '订单金额有效性校验', type: 'accuracy', tableName: 'order_info', columnName: 'total_amount', expression: 'total_amount > 0', threshold: 100, enabled: true },
  { id: 'qr_5', name: '订单状态一致性', type: 'consistency', tableName: 'order_info', columnName: 'status', expression: 'status IN (0,1,2,3,4)', threshold: 100, enabled: true },
  { id: 'qr_6', name: '数据时效性-7天内更新', type: 'timeliness', tableName: 'order_info', columnName: 'update_time', expression: 'DATEDIFF(NOW(), update_time) <= 7', threshold: 90, enabled: true },
  { id: 'qr_7', name: '产品价格非负校验', type: 'accuracy', tableName: 'product_info', columnName: 'price', expression: 'price >= 0', threshold: 100, enabled: true },
  { id: 'qr_8', name: '库存数量完整性', type: 'completeness', tableName: 'inventory', columnName: 'quantity', expression: 'quantity IS NOT NULL', threshold: 98, enabled: true },
  { id: 'qr_9', name: '支付订单ID存在性', type: 'consistency', tableName: 'payment_record', columnName: 'order_id', expression: 'order_id IN (SELECT id FROM order_info)', threshold: 99, enabled: false },
  { id: 'qr_10', name: '邮箱格式校验', type: 'accuracy', tableName: 'user_info', columnName: 'email', expression: 'email REGEXP "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\\\.[a-zA-Z]{2,}$"', threshold: 90, enabled: true }
]

export const mockQualityResults: QualityResult[] = mockQualityRules.map((rule, idx) => {
  const score = Math.floor(Math.random() * 30) + 70
  const totalCount = Math.floor(Math.random() * 50000) + 1000
  const passCount = Math.floor(totalCount * score / 100)
  return {
    id: `res_${idx + 1}`,
    ruleId: rule.id,
    ruleName: rule.name,
    tableName: rule.tableName,
    score,
    totalCount,
    passCount,
    failCount: totalCount - passCount,
    executeTime: `2024-12-0${(idx % 7) + 1} 0${(idx % 4) + 2}:${String((idx * 5) % 60).padStart(2, '0')}:00`,
    status: score >= 95 ? 'success' : score >= 85 ? 'warning' : 'failed'
  }
})

export const mockQualityReport: QualityReport = {
  overallScore: Math.round(mockQualityResults.reduce((sum, r) => sum + r.score, 0) / mockQualityResults.length),
  totalRules: mockQualityRules.length,
  passRules: mockQualityResults.filter(r => r.status === 'success').length,
  warningRules: mockQualityResults.filter(r => r.status === 'warning').length,
  failedRules: mockQualityResults.filter(r => r.status === 'failed').length,
  results: mockQualityResults
}

export const mockTagCategories: TagCategory[] = [
  { id: 'tc_1', name: '数据分类', description: '按数据业务类型分类', color: '#1890ff', tagCount: 5 },
  { id: 'tc_2', name: '安全等级', description: '按数据安全等级分类', color: '#f5222d', tagCount: 4 },
  { id: 'tc_3', name: '数据状态', description: '按数据当前状态分类', color: '#52c41a', tagCount: 3 },
  { id: 'tc_4', name: '业务域', description: '按业务归属域分类', color: '#722ed1', tagCount: 6 },
  { id: 'tc_5', name: '使用场景', description: '按数据使用场景分类', color: '#fa8c16', tagCount: 4 }
]

const tagColors = ['#1890ff', '#f5222d', '#52c41a', '#722ed1', '#fa8c16', '#13c2c2', '#eb2f96', '#faad14']

export const mockTags: Tag[] = [
  { id: 't_1', name: '核心数据', color: tagColors[0], category: '数据分类', description: '业务核心数据资产', useCount: 156, createTime: '2024-01-10 10:00:00' },
  { id: 't_2', name: '维度数据', color: tagColors[0], category: '数据分类', description: '维度表数据', useCount: 89, createTime: '2024-01-10 10:05:00' },
  { id: 't_3', name: '事实数据', color: tagColors[0], category: '数据分类', description: '事实表数据', useCount: 67, createTime: '2024-01-10 10:10:00' },
  { id: 't_4', name: '日志数据', color: tagColors[0], category: '数据分类', description: '各类日志数据', useCount: 45, createTime: '2024-01-10 10:15:00' },
  { id: 't_5', name: '报表数据', color: tagColors[0], category: '数据分类', description: '报表输出数据', useCount: 38, createTime: '2024-01-10 10:20:00' },
  { id: 't_6', name: 'L1-公开', color: tagColors[1], category: '安全等级', description: '可公开访问数据', useCount: 23, createTime: '2024-01-12 09:00:00' },
  { id: 't_7', name: 'L2-内部', color: tagColors[1], category: '安全等级', description: '内部使用数据', useCount: 145, createTime: '2024-01-12 09:05:00' },
  { id: 't_8', name: 'L3-敏感', color: tagColors[1], category: '安全等级', description: '敏感数据，需授权', useCount: 98, createTime: '2024-01-12 09:10:00' },
  { id: 't_9', name: 'L4-核心', color: tagColors[1], category: '安全等级', description: '最核心机密数据', useCount: 34, createTime: '2024-01-12 09:15:00' },
  { id: 't_10', name: '已归档', color: tagColors[2], category: '数据状态', description: '已归档的历史数据', useCount: 56, createTime: '2024-01-15 11:00:00' },
  { id: 't_11', name: '待治理', color: tagColors[2], category: '数据状态', description: '需要治理的数据', useCount: 42, createTime: '2024-01-15 11:05:00' },
  { id: 't_12', name: '已认证', color: tagColors[2], category: '数据状态', description: '已通过质量认证', useCount: 178, createTime: '2024-01-15 11:10:00' },
  { id: 't_13', name: '用户域', color: tagColors[3], category: '业务域', description: '用户相关数据', useCount: 67, createTime: '2024-01-18 14:00:00' },
  { id: 't_14', name: '交易域', color: tagColors[3], category: '业务域', description: '交易相关数据', useCount: 54, createTime: '2024-01-18 14:05:00' },
  { id: 't_15', name: '商品域', color: tagColors[3], category: '业务域', description: '商品相关数据', useCount: 48, createTime: '2024-01-18 14:10:00' },
  { id: 't_16', name: '营销域', color: tagColors[3], category: '业务域', description: '营销活动数据', useCount: 32, createTime: '2024-01-18 14:15:00' },
  { id: 't_17', name: '物流域', color: tagColors[3], category: '业务域', description: '物流配送数据', useCount: 28, createTime: '2024-01-18 14:20:00' },
  { id: 't_18', name: '财务域', color: tagColors[3], category: '业务域', description: '财务相关数据', useCount: 36, createTime: '2024-01-18 14:25:00' },
  { id: 't_19', name: '实时分析', color: tagColors[4], category: '使用场景', description: '实时分析场景使用', useCount: 41, createTime: '2024-01-20 16:00:00' },
  { id: 't_20', name: 'BI报表', color: tagColors[4], category: '使用场景', description: 'BI报表数据源', useCount: 89, createTime: '2024-01-20 16:05:00' },
  { id: 't_21', name: '机器学习', color: tagColors[4], category: '使用场景', description: '模型训练数据', useCount: 27, createTime: '2024-01-20 16:10:00' },
  { id: 't_22', name: '数据开放', color: tagColors[4], category: '使用场景', description: '对外开放共享数据', useCount: 18, createTime: '2024-01-20 16:15:00' }
]

export const mockDashboardStats: DashboardStats = {
  totalTables: mockTables.length,
  totalColumns: mockTables.reduce((sum, t) => sum + t.columns.length, 0),
  totalTags: mockTags.length,
  qualityScore: mockQualityReport.overallScore,
  tableGrowth: 12.5,
  qualityTrend: 3.2,
  recentUpdates: 156,
  activeUsers: 28
}

export const mockTableChanges: TableChange[] = [
  {
    id: 'chg_1',
    tableId: 'tbl_1',
    tableName: 'user_info',
    database: 'ods',
    schema: 'ods',
    changeType: 'column_add',
    changeTitle: '新增字段',
    changeDetail: '新增字段 remark，用于存储用户备注信息',
    detailData: {
      columnName: 'remark',
      field: 'name',
      newValue: 'remark'
    },
    impactScope: ['user_info', 'dwd_user_info', 'ads_user_profile'],
    changeTime: '2024-12-10 14:30:00',
    operator: '张三'
  },
  {
    id: 'chg_2',
    tableId: 'tbl_1',
    tableName: 'user_info',
    database: 'ods',
    schema: 'ods',
    changeType: 'column_modify',
    changeTitle: '修改字段类型',
    changeDetail: '字段 phone 类型由 varchar(20) 改为 varchar(32)',
    detailData: {
      columnName: 'phone',
      field: 'type',
      oldValue: 'varchar(20)',
      newValue: 'varchar(32)'
    },
    impactScope: ['user_info', 'dwd_user_info'],
    changeTime: '2024-12-09 10:15:00',
    operator: '李四'
  },
  {
    id: 'chg_3',
    tableId: 'tbl_2',
    tableName: 'order_info',
    database: 'ods',
    schema: 'ods',
    changeType: 'table_modify',
    changeTitle: '修改表描述',
    changeDetail: '表描述由"订单主表"改为"订单主表，存储所有订单核心信息"',
    detailData: {
      field: 'description',
      oldValue: '订单主表',
      newValue: '订单主表，存储所有订单核心信息'
    },
    impactScope: ['order_info'],
    changeTime: '2024-12-08 16:45:00',
    operator: '王五'
  },
  {
    id: 'chg_4',
    tableId: 'tbl_3',
    tableName: 'order_detail',
    database: 'ods',
    schema: 'ods',
    changeType: 'tag_change',
    changeTitle: '添加标签',
    changeDetail: '添加标签「核心数据」',
    detailData: {
      action: 'add',
      tag: '核心数据'
    },
    impactScope: ['order_detail'],
    changeTime: '2024-12-07 11:20:00',
    operator: '张三'
  },
  {
    id: 'chg_5',
    tableId: 'tbl_4',
    tableName: 'product_info',
    database: 'ods',
    schema: 'ods',
    changeType: 'column_remove',
    changeTitle: '删除字段',
    changeDetail: '删除字段 deprecated_field，该字段已废弃不再使用',
    detailData: {
      columnName: 'deprecated_field',
      field: 'name',
      oldValue: 'deprecated_field'
    },
    impactScope: ['product_info', 'dwd_product_info', 'dws_sales_stat'],
    changeTime: '2024-12-06 09:30:00',
    operator: '赵六'
  },
  {
    id: 'chg_6',
    tableId: 'tbl_1',
    tableName: 'user_info',
    database: 'ods',
    schema: 'ods',
    changeType: 'column_modify',
    changeTitle: '修改字段描述',
    changeDetail: '字段 email 描述由"邮箱地址"改为"用户注册邮箱，用于找回密码"',
    detailData: {
      columnName: 'email',
      field: 'description',
      oldValue: '邮箱地址',
      newValue: '用户注册邮箱，用于找回密码'
    },
    impactScope: ['user_info'],
    changeTime: '2024-12-05 15:00:00',
    operator: '李四'
  },
  {
    id: 'chg_7',
    tableId: 'tbl_5',
    tableName: 'category_info',
    database: 'ods',
    schema: 'ods',
    changeType: 'table_modify',
    changeTitle: '变更负责人',
    changeDetail: '负责人由"王五"改为"钱七"',
    detailData: {
      field: 'owner',
      oldValue: '王五',
      newValue: '钱七'
    },
    impactScope: ['category_info'],
    changeTime: '2024-12-04 14:10:00',
    operator: '管理员'
  },
  {
    id: 'chg_8',
    tableId: 'tbl_6',
    tableName: 'payment_record',
    database: 'ods',
    schema: 'ods',
    changeType: 'tag_change',
    changeTitle: '移除标签',
    changeDetail: '移除标签「待治理」',
    detailData: {
      action: 'remove',
      tag: '待治理'
    },
    impactScope: ['payment_record'],
    changeTime: '2024-12-03 10:45:00',
    operator: '王五'
  }
]

export const mockNotifications: Notification[] = mockTableChanges.slice(0, 6).map((change, idx) => ({
  id: `notif_${idx + 1}`,
  userId: '1',
  changeId: change.id,
  tableChange: change,
  isRead: idx >= 3,
  readTime: idx >= 3 ? `2024-12-${String(10 - idx).padStart(2, '0')} 16:00:00` : undefined,
  createTime: change.changeTime
}))

export const mockWatchedTables: WatchedTable[] = [
  {
    id: 'watch_1',
    tableId: 'tbl_1',
    tableName: 'user_info',
    database: 'ods',
    schema: 'ods',
    description: 'user_info表，存储userinfo相关数据',
    watchTime: '2024-11-01 10:00:00'
  },
  {
    id: 'watch_2',
    tableId: 'tbl_2',
    tableName: 'order_info',
    database: 'ods',
    schema: 'ods',
    description: 'order_info表，存储orderinfo相关数据',
    watchTime: '2024-11-15 14:30:00'
  },
  {
    id: 'watch_3',
    tableId: 'tbl_4',
    tableName: 'product_info',
    database: 'ods',
    schema: 'ods',
    description: 'product_info表，存储productinfo相关数据',
    watchTime: '2024-12-01 09:00:00'
  }
]

export function mockSearch(params: SearchParams): PageResult<MetadataSearchResult> {
  const { keyword, type, database, tag, page, pageSize } = params
  let results: MetadataSearchResult[] = []

  function escapeHtml(s: string): string {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  function buildHighlight(rawName: string): string {
    if (!keyword) return escapeHtml(rawName)
    const escaped = escapeHtml(rawName)
    const safeKw = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return escaped.replace(new RegExp(escapeHtml(safeKw), 'gi'), m => `<em>${m}</em>`)
  }

  mockTables.forEach(table => {
    if (keyword && !table.name.toLowerCase().includes(keyword.toLowerCase()) && !table.description.includes(keyword)) {
      return
    }
    if (database && table.database !== database) return
    if (tag && !table.tags.includes(tag)) return
    if (type && type !== 'table') return

    results.push({
      id: table.id,
      type: 'table',
      name: `${table.database}.${table.name}`,
      database: table.database,
      description: table.description,
      tags: table.tags,
      score: Math.floor(Math.random() * 30) + 70,
      highlight: buildHighlight(`${table.database}.${table.name}`)
    })

    table.columns.forEach(col => {
      if (keyword && !col.name.toLowerCase().includes(keyword.toLowerCase()) && !col.description.includes(keyword)) {
        return
      }
      if (type && type !== 'column') return
      results.push({
        id: col.id,
        type: 'column',
        name: `${table.database}.${table.name}.${col.name}`,
        database: table.database,
        _tableId: table.id,
        description: col.description,
        tags: table.tags,
        score: Math.floor(Math.random() * 30) + 60,
        highlight: buildHighlight(col.name)
      } as any)
    })
  })

  mockDictTypes.forEach(dict => {
    if (keyword && !dict.name.includes(keyword) && !dict.code.includes(keyword)) return
    if (type && type !== 'dict') return
    results.push({
      id: dict.id,
      type: 'dict',
      name: dict.name,
      description: dict.description,
      tags: [],
      score: Math.floor(Math.random() * 30) + 65,
      highlight: buildHighlight(dict.name)
    })
  })

  results.sort((a, b) => b.score - a.score)
  const start = (page - 1) * pageSize
  const end = start + pageSize

  return {
    list: results.slice(start, end),
    total: results.length,
    page,
    pageSize
  }
}
