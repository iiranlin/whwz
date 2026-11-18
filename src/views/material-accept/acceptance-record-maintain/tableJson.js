import { statusArr, acceptanceFlagArr, acceptanceLevelArr, facadeFlagObj, facadeFlagArr, brandFlagObj, brandFlagArr, documentTypeObj, validityPeriodUnitArr } from '@/utils/dictionary'

export const columns = [
  {
    field: "spdCode",
    title: "采购订单号",
    minWidth: 120,
    align: "center",
    searchable: true,
    searchType: "input",
  },
  // {
  //   field: "scontCode",
  //   title: "合同号",
  //   minWidth: 140,
  //   align: "center",
  //   type: 'link',
  //   searchable: true,
  //   searchType: "input",
  // },
  // {
  //   field: "matlPcodeImg",
  //   title: "合同图片",
  //   minWidth: 120,
  //   slotName: 'matlPcodeImg',
  // },
  {
    field: "suName",
    title: "供应商",
    minWidth: 130,
    align: "center",
    searchable: true,
    searchType: "input",
  },
  {
    field: "bmName",
    title: "制单人",
    minWidth: 100,
    align: "center",
    searchable: true,
    searchType: "input",
  },
    {
    field: "userName",
    title: "到货确认人",
    minWidth: 100,
    searchable: true,
    hideInTable: true,
    searchType: "input",
  },
  {
    field: "matlCode",
    title: "物资编号",
    minWidth: 120,
    align: "center",
    searchable: true,
    searchType: "input",
  },
  {
    field: "matlName",
    title: "物资名称",
    minWidth: 130,
    align: "center",
    searchable: true,
    searchType: "input",
  },
  {
    field: "matlTypeSlot",
    title: "规格型号/材质/图号",
    minWidth: 130,
    align: "center",
    slotName: 'matlTypeSlot',
  },
  {
    field: "matlType",
    title: "规格型号",
    minWidth: 140,
    hideInTable: true,
    searchable: true,
    searchType: "input",
  },
  {
    field: "matlUnit",
    title: "计量单位",
    minWidth: 74,
    align: "center",
  },
  {
    field: "contPrice",
    title: "采购单价",
    minWidth: 74,
    align: "center",
    type: 'number',
    formatter: (row, column, cellValue) => cellValue != null ? Number(cellValue).toFixed(2) : ''
  },
  {
    field: "purNum",
    title: "采购数量",
    minWidth: 74,
    align: "center",
    type: 'number',
    formatter: (row, column, cellValue) => cellValue != null ? Number(cellValue).toFixed(4) : ''
  },
  {
    field: "deliverNum",
    title: "发货数量",
    minWidth: 74,
    align: "center",
    hideInTable: true,
    type: 'number',
    formatter: (row, column, cellValue) => cellValue != null ? Number(cellValue).toFixed(4) : ''
  },
  {
    field: "batchNo",
    title: "发货批次号",
    minWidth: 86,
    align: "center",
    hideInTable: true,
  },
  {
    field: "arrivalNum",
    title: "到货确认数量",
    minWidth: 100,
    align: "center",
    type: 'number',
    formatter: (row, column, cellValue) => cellValue != null ? Number(cellValue).toFixed(4) : ''
  },
  {
    field: "facadeFlag",
    title: "外观标志",
    minWidth: 100,
    type: "dict",
    dict: facadeFlagArr,
    slotName: 'facadeFlag',
  },
  {
    field: "acceptanceFlag",
    title: "是否通过验收",
    minWidth: 120,
    type: "dict",
    dict: acceptanceFlagArr,
    slotName: 'acceptanceFlag',
  },
  {
    field: "acceptanceNumber",
    title: "验收通过数量",
    minWidth: 180,
    type: 'number',
    formatter: (row, column, cellValue) => cellValue != null && cellValue !== '' ? Number(cellValue).toFixed(4) : '',
    editProps: ({ column, props, row }) => ({
      ...props,
      min: 0.0001,
      max: row.arrivalNum,
      precision: 4,
      disabled: row.acceptanceFlag != '1'
    }),
    editRender: { name: 'el-input-number' }
  },
  {
    field: "comments",
    title: "验收说明",
    minWidth: 120,
    slotName: 'comments',
  },
  {
    field: "madeBrand",
    title: "产地/品牌",
    minWidth: 120,
    align: "center",
  },
  {
    field: "brandFlag",
    title: "品牌是否相符",
    minWidth: 120,
    type: "dict",
    dict: brandFlagArr,
    slotName: 'brandFlag',
    align: "center",
  },
  {
    field: "brandAccount",
    title: "品牌不符说明",
    minWidth: 120,
    align: "center",
    slotName: 'brandAccount',
  },
  {
    field: "jointReceiver",
    title: "联合验收人员",
    minWidth: 160,
    hideInTable: true,
    slotName: 'jointReceiver',
  },
  {
    field: "productionDate",
    title: "生产日期",
    minWidth: 150,
    slotName: 'productionDate',
  },
  {
    field: "validityPeriod",
    title: "有效期",
    minWidth: 100,
    slotName: 'validityPeriod',
  },
  {
    field: "validityPeriodUnit",
    title: "有效期单位",
    minWidth: 90,
    type: "dict",
    dict: validityPeriodUnitArr,
    slotName: 'validityPeriodUnit',
  },
  {
    field: "expirationDate",
    title: "到期日期",
    minWidth: 150,
    slotName: 'expirationDate',
  },
  {
    field: "conversionBasis",
    title: "换算依据",
    minWidth: 120,
    hideInTable: true,
    slotName: 'conversionBasis',
  },
  {
    field: "credCode",
    title: "技证号",
    minWidth: 120,
    hideInTable: true,
    slotName: 'credCode',
  },
  {
    field: "arrName",
    title: "到货地点",
    minWidth: 140,
    hideInTable: true,
    searchable: false,
    searchType: "input",
  },
  {
    field: "createTime",
    title: "发货日期",
    minWidth: 160,
    type: 'date',
    hideInTable: true,
    searchable: false,
    searchType: "dateRange",
  },
  {
    field: "arrivalDate",
    title: "到货确认日期",
    minWidth: 100,
    type: 'date',
    searchable: false,
    hideInTable: true,
    searchType: "dateRange",
  },
  {
    field: "userName",
    title: "到货确认人",
    searchable: false,
    minWidth: 100,
    align: "center",
  },
  {
    field: "acceptanceLevel",
    title: "验收级别",
    minWidth: 100,
    type: "dict",
    searchable: false,
    hideInTable: true,
    searchType: "select",
    requestOptions: async () => acceptanceLevelArr,
    optionsCacheKey: "acceptance-record-maintain:acceptanceLevel",
    slotName: 'acceptanceLevel',
  },
  {
    field: "mallOrder",
    title: "是否商城订单",
    minWidth: 100,
    type: "dict",
    searchable: false,
    hideInTable: true,
    searchType: "select",
    requestOptions: async () => statusArr,
    optionsCacheKey: "acceptance-record-maintain:mallOrder",
  },
]

export const toolbarConfig = {
  buttons: [
    { code: 'save', name: '保存', type: 'primary'},
    { code: 'upload', name: '上传验收附件', showInTop: false, showInRow: true},
    // { code: 'adjust', name: '商城订单调整', showInTop: false, showInRow: true,
    //   disabled: (selectedRows) => {
    //     const {mallOrder} = selectedRows[0] || {}
    //     if(mallOrder == '0'){
    //       return true
    //     }
    //     return false
    //   }
    // },
    { code: 'history', name: '验收历史', showInTop: false, showInRow: true},
  ]
}

export const fileTableJson = [
  {isShow: true, fixed: false, type: 'dict', key: 'type', prop: 'type', label: '证件类型', align: 'center', width: 160, stats: documentTypeObj},
  {isShow: true, fixed: false, type: 'link', key: 'fileName', prop: 'fileName', label: '文件名称', align: 'center', width: 160},
  {isShow: true, fixed: false, type: 'date', key: 'uploadDate', prop: 'uploadDate', label: '上传时间', align: 'center', width: 160},
  {isShow: true, fixed: false, type: '', key: 'makerName', prop: 'makerName', label: '上传人', align: 'center', width: 160},
]

export const fileTableButtonJson = [
  {code: 'delete', name: '删除', type: 'inline'},
]

export const historyTableJson = [
  {isShow: true, fixed: false, type: '', key: 'userName', prop: 'userName', label: '验收人', align: 'center', width: 120},
  {isShow: false, fixed: false, type: 'slot', key: 'acceptanceLevel', prop: 'acceptanceLevel', label: '验收级别', align: 'center', width: 160},
  {isShow: true, fixed: false, type: 'slot', key: 'acceptanceNumber', prop: 'acceptanceNumber', label: '验收通过数量', align: 'right', width: 120},
  {isShow: false, fixed: false, type: '', key: 'conversionBasis', prop: 'conversionBasis', label: '换算依据', align: 'right', width: 120},
  {isShow: true, fixed: false, type: 'dict', key: 'facadeFlag', prop: 'facadeFlag', label: '外观标志', align: 'center', stats: facadeFlagObj, width: 120},
  {isShow: true, fixed: false, type: '', key: 'comments', prop: 'comments', label: '验收说明', align: 'center', width: 120},
  {isShow: true, fixed: false, type: 'dict', key: 'brandFlag', prop: 'brandFlag', label: '品牌是否相符', align: 'center', stats: brandFlagObj, width: 120},
  {isShow: true, fixed: false, type: '', key: 'brandAccount', prop: 'brandAccount', label: '品牌不符说明', align: 'center', width: 120},
  {isShow: false, fixed: false, type: '', key: 'credCode', prop: 'credCode', label: '技证号', align: 'center', width: 120},
  {isShow: true, fixed: false, type: 'date', key: 'productionDate', prop: 'productionDate', label: '生产日期', align: 'center', width: 120},
  {isShow: true, fixed: false, type: 'date', key: 'validityPeriod', prop: 'validityPeriod', label: '有效期', align: 'center', width: 120},
  {isShow: true, fixed: false, type: '', key: 'validityPeriodUnit', prop: 'validityPeriodUnit', label: '有效单位', align: 'center', width: 120},
  {isShow: true, fixed: false, type: 'date', key: 'expirationDate', prop: 'expirationDate', label: '到期日期', align: 'center', width: 120},
  {isShow: true, fixed: 'right', type: 'slot', key: 'viewAttachment', prop: 'viewAttachment', label: '查看附件', align: 'center', width: 120},
]

export const scontTableJson = [
  {isShow: true, fixed: false, type: 'slot', key: 'seffeFlag', prop: 'seffeFlag', label: '有效状态', align: 'center', width: 160},
  {isShow: true, fixed: false, type: '', key: 'smatlCode', prop: 'smatlCode', label: '物资编号', align: 'center', width: 160},
  {isShow: true, fixed: false, type: '', key: 'smatlName', prop: 'smatlName', label: '物资名称', align: 'center', width: 160},
  {isShow: true, fixed: false, type: '', key: 'smatlType', prop: 'smatlType', label: '规格型号', align: 'center', width: 160},
  {isShow: true, fixed: false, type: '', key: 'smatlUnit', prop: 'smatlUnit', label: '计量单位', align: 'center', width: 160},
  {isShow: true, fixed: false, type: '', key: 'supplierType', prop: 'supplierType', label: '供应商类型', align: 'center', width: 160},
  {isShow: true, fixed: false, type: '', key: 'smadeBrand', prop: 'smadeBrand', label: '产地/品牌', align: 'left', width: 160},
  {isShow: true, fixed: false, type: '', key: 'ncontPrice', prop: 'ncontPrice', label: '采购单价(元)', align: 'right', width: 160},
  {isShow: true, fixed: false, type: '', key: 'nexfPrice', prop: 'nexfPrice', label: '出厂价(元)', align: 'right', width: 160},
  {isShow: true, fixed: false, type: '', key: 'ncontNum', prop: 'ncontNum', label: '数量', align: 'right', width: 160},
  {isShow: true, fixed: false, type: '', key: 'ncontMoney', prop: 'ncontMoney', label: '金额(元)', align: 'right', width: 160},
  {isShow: true, fixed: false, type: '', key: 'singlePriceTax', prop: 'singlePriceTax', label: '财务预算单价(含税)', align: 'right', width: 160},
  {isShow: true, fixed: false, type: '', key: 'limitPriceTax', prop: 'limitPriceTax', label: '采购最高限价(含税)', align: 'right', width: 160},
  {isShow: true, fixed: false, type: '', key: 'budgetPriceTax', prop: 'budgetPriceTax', label: '采购方案估算单价(含税)', align: 'right', width: 200},
  {isShow: true, fixed: false, type: '', key: 'averagePriceTax', prop: 'averagePriceTax', label: '市场平均价或公允价格(含税)', align: 'right', width: 200},
  {isShow: true, fixed: false, type: '', key: 'planSinglePriceTax', prop: 'planSinglePriceTax', label: '投资计划或概预算单价(含税)', align: 'right', width: 200},
  {isShow: true, fixed: false, type: '', key: 'planPriceTax', prop: 'planPriceTax', label: '投资计划或概预算总价(含税)', align: 'right', width: 200},
  {isShow: true, fixed: false, type: '', key: 'planprojName', prop: 'planprojName', label: '投资计划或概预算文号', align: 'left', width: 200},
  {isShow: true, fixed: false, type: '', key: 'nDeliveryDays', prop: 'nDeliveryDays', label: '供货期(天)', align: 'right', width: 160},
  {isShow: true, fixed: false, type: '', key: 'scomments', prop: 'scomments', label: '备注', align: 'left', width: 160},
]