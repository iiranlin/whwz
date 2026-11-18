import { statusArr } from '@/utils/dictionary'
export const formJson = [
  {prop: 'equipCode', label: '项目编码', type: 'input'},
  {prop: 'equipName', label: '项目名称', type: 'input'},
  {prop: 'equipType', label: '项目类型', type: 'input'},
  {prop: 'status', label: '是否有效', type: 'select', selectData: statusArr}
]
