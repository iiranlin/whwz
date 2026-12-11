<template>
  <ep-dialog :title="dialogType == 'create'?'新增部门':'修改部门'" v-model="visible" width="700px" top="5vh" append-to-body>
    <div class="sso-front-table-container">
      <el-form class="form-wrapper" :model="formData" :rules="rules" ref="elForm" :inline="true" label-width="80px"> 
        <div class="form-left flex1">
          <el-form-item prop="unitCode" label="单位：">
            <el-select v-model="selectedUnitId" filterable placeholder="请选择单位" @change="changeUnit">
              <el-option v-for="unit in availableUnits" :key="unit.id"
                :label="unit.unitName" :value="unit.id" />
            </el-select>
          </el-form-item>
          <el-form-item prop="plantCode" label="地区编码：">
            <el-input v-model.trim="formData.plantCode" placeholder="请输入地区编码"  :disabled="dialogType != 'create'"/>
          </el-form-item>
          <el-form-item prop="plantName" label="地区名称：">
            <el-input v-model.trim="formData.plantName" placeholder="请输入地区名称" />
          </el-form-item>
          <el-form-item label="是否有效：" prop="status">
            <el-select v-model="formData.status" placeholder="请选择是否有效" clearable>
              <el-option v-for="item in statusArr" :key="item.value" :label="item.label" :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </div>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visible = false" class="cancel-btn"><svg-icon icon-class="cancel" />&nbsp;关闭</el-button>
        <el-button type="primary" class="determine-btn" @click="saveBtn"><svg-icon icon-class="determine" />&nbsp;{{ dialogType === 'create'?'保存':'确定' }}</el-button>
      </div>
    </template>
  </ep-dialog>
</template>

<script setup>
import { statusArr } from '@/utils/dictionary'
import { plantDictCreateModify } from '@/api/warehouse/plantDict'
const { proxy } = getCurrentInstance()

// 接收参数并指定类型（可选）
const props = defineProps({
  unitObj: {
    type: Object,
    default: null
  },
  unitOptions: {
    type: Array,
    default: () => []
  }
})

const visible = ref(false)
const dialogType = ref('create')

const initialForm = {
  unitCode: '',
  unitName: '',
  plantCode: '',
  plantName: '',
  status: '1'
}
const formData = ref({ ...initialForm })
const originalUnit = ref(null)
const selectedUnitId = ref('')
let initialUnitId = ''
let initialUnit = {}
const originalUnitOptionId = '__original_unit__'
const rules = {
  unitCode: [{ required: true, message: '请选择单位', trigger: 'change' }],
  plantCode: [{ required: true, message: '请输入地区编码', trigger: 'blur' }],
  plantName: [{ required: true, message: '请输入地区名称', trigger: 'blur' }],
  status: [{ required: true, message: '请选择是否有效', trigger: ['blur', 'change'] }],
}

const availableUnits = computed(() => originalUnit.value
  ? [originalUnit.value, ...props.unitOptions]
  : props.unitOptions)

function changeUnit(id) {
  const unit = id === initialUnitId ? initialUnit : availableUnits.value.find(unit => unit.id === id)
  if (unit) {
    const { unitCode, unitName, sysCode, railwayCode } = unit
    Object.assign(formData.value, { unitCode, unitName, sysCode, railwayCode })
  }
}

// 声明触发的事件（可选，增强类型校验）
const emit = defineEmits(['createSuccess']);

// 显示弹框
function show(type, row = {}) {
  dialogType.value = type
  formData.value = { ...initialForm, ...(type === 'create' ? props.unitObj : row) }
  const { unitCode, unitName, sysCode, railwayCode } = formData.value
  initialUnit = { unitCode, unitName, sysCode, railwayCode }
  const matchingUnits = props.unitOptions.filter(unit => unit.unitName === unitName)
  const unit = matchingUnits.find(unit => unit.unitCode === unitCode)
    ?? (matchingUnits.length === 1 ? matchingUnits[0] : null)
  originalUnit.value = !unit && unitCode && unitName
    ? { id: originalUnitOptionId, ...initialUnit }
    : null
  initialUnitId = unit?.id ?? originalUnit.value?.id ?? ''
  selectedUnitId.value = initialUnitId
  visible.value = true
  proxy.$nextTick(() => proxy.$refs.elForm?.clearValidate())
}

const saveBtn = () => {
  proxy.$refs.elForm.validate(valid => {
    if (valid) {
      proxy.$modal.loading()
      plantDictCreateModify(formData.value, dialogType.value).then( ({message}) => {
          proxy.$modal.msgSuccess(message)
          visible.value = false
          emit('createSuccess')
      }).finally( () => {
        proxy.$modal.closeLoading()
      })
    }
  })
}

defineExpose({
  show,
})
</script>
<style lang="scss" scoped>
</style>