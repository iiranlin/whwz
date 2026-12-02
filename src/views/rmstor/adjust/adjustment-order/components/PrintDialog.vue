<template>
  <ep-dialog v-model="visible" title="打印" width="1040px" top="5vh" append-to-body>
    <div v-if="!pages.length" class="print-status" role="status">
      {{ loading ? '正在加载物资调整单…' : statusMessage }}
    </div>
    <div id="adjustment-order-print" ref="printArea" class="print-area">
      <section v-for="(page, index) in pages" :key="index" class="adjustment-slip">
        <div class="slip-content">
          <header class="slip-header">
            <h1>物资调整单</h1>
            <qr-code-component
              v-if="page.order.adjustCode"
              class="slip-qr"
              :text="page.order.adjustCode"
              :size="56"
              :margin="4"
              render-as="svg"
            />
            <div class="slip-fields">
              <div>调整单号：{{ page.order.adjustCode }}</div>
              <div>地区：{{ page.order.plantName }}</div>
              <div>打印日期：{{ printDate }}</div>
              <div>仓库：{{ page.order.depotName }}</div>
              <div v-if="page.pageCount > 1">联次：{{ page.pageNumber }} / {{ page.pageCount }}</div>
            </div>
          </header>

          <table class="slip-materials">
            <colgroup>
              <col style="width: 5%">
              <col style="width: 15%">
              <col style="width: 32%">
              <col style="width: 8%">
              <col v-for="column in quantityAndAmountColumns" :key="column.key" style="width: 10%">
            </colgroup>
            <thead>
              <tr>
                <th v-for="column in printMatlTableJson" :key="column.key" scope="col">{{ column.label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(detail, rowIndex) in page.rows" :key="rowIndex">
                <td>{{ detail ? page.offset + rowIndex + 1 : '' }}</td>
                <td>{{ detail?.matlCode }}</td>
                <td class="material-name">{{ detail?.matlName }} {{ detail?.matlType }}</td>
                <td>{{ detail?.matlUnit }}</td>
                <td v-for="column in quantityAndAmountColumns" :key="column.key">
                  {{ detail?.[column.prop] }}
                </td>
              </tr>
            </tbody>
            <tfoot v-if="page.last">
              <tr>
                <th scope="row">备注</th>
                <td colspan="5" class="slip-comments">{{ page.order.comments }}</td>
                <th scope="row">整单合计</th>
                <td>{{ page.total }}</td>
              </tr>
            </tfoot>
          </table>

          <footer class="slip-signatures">
            <div>制单人：<span>{{ page.order.dprName }}</span></div>
            <div>审批人：<span>{{ page.order.approver }}</span></div>
          </footer>
        </div>
      </section>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button class="cancel-btn" @click="visible = false">
          <svg-icon icon-class="cancel" />&nbsp;关闭
        </el-button>
        <el-button
          v-print="printSetting"
          type="primary"
          class="determine-btn"
          :disabled="loading || !pages.length"
          @click.capture="fitPrintPages"
        >
          <svg-icon icon-class="determine" />&nbsp;打印
        </el-button>
      </div>
    </template>
  </ep-dialog>
</template>

<script setup>
import QrCodeComponent from '@/components/QrCodeComponent'
import { printMatlTableJson } from '../tableJson'
import { rmstorInternalprintList } from '@/api/rmstor/adjustment-order'
import { parseTime } from '@/utils/generalMethod'

const rowsPerPage = 5
const quantityAndAmountColumns = printMatlTableJson.slice(4)
const printSetting = { id: 'adjustment-order-print', popTitle: '物资调整单' }

const visible = ref(false)
const loading = ref(false)
const statusMessage = ref('')
const orders = ref([])
const printArea = ref(null)
const printDate = ref('')
let requestVersion = 0

const pages = computed(() => orders.value.flatMap(order => {
  const details = order.ras || []
  const pageCount = Math.max(1, Math.ceil(details.length / rowsPerPage))
  const total = details.reduce((sum, detail) => sum + Number(detail.profitAmount ?? 0), 0).toFixed(2)

  return Array.from({ length: pageCount }, (_, index) => {
    const offset = index * rowsPerPage
    return {
      order,
      pageCount,
      pageNumber: index + 1,
      offset,
      rows: Array.from({ length: rowsPerPage }, (_, row) => details[offset + row]),
      last: index + 1 === pageCount,
      total,
    }
  })
}))

function fitPrintPages() {
  // 物资名称或备注换行后，按整联缩放，保留所有文字。
  for (const slip of printArea.value.children) {
    const content = slip.firstElementChild
    const style = getComputedStyle(slip)
    const availableHeight = parseFloat(style.minHeight) - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
    const scale = Math.min(1, availableHeight / content.getBoundingClientRect().height)
    content.style.setProperty('--print-scale', scale)
  }
}

async function show(ids) {
  const version = ++requestVersion
  visible.value = true
  loading.value = true
  orders.value = []
  printDate.value = parseTime(new Date(), '{y}年{m}月')

  try {
    const { data } = await rmstorInternalprintList(ids)
    if (version !== requestVersion) return

    const positions = new Map(ids.map((id, index) => [String(id), index]))
    const positionOf = order => positions.get(String(order.id)) ?? ids.length
    orders.value = (data || []).slice().sort((a, b) => positionOf(a) - positionOf(b))
    statusMessage.value = '未找到可打印的物资调整单。'
  } catch {
    if (version === requestVersion) statusMessage.value = '物资调整单加载失败，请关闭后重试。'
  } finally {
    if (version === requestVersion) loading.value = false
  }
}

defineExpose({ show })
</script>

<style lang="scss" scoped>
.print-status {
  padding: 24px 0;
  text-align: center;
}

.print-area {
  max-height: 65vh;
  overflow: auto;
}

.adjustment-slip {
  box-sizing: border-box;
  width: 254mm;
  min-height: 93mm;
  margin: 0 auto 12px;
  padding: 4mm 12mm;
  outline: 1px solid #ddd;
  outline-offset: -1px;
  background: #fff;
  color: #000;
  font-size: 9pt;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.slip-header {
  position: relative;
  min-height: 15mm;
  margin-bottom: 1.5mm;

  h1 {
    margin: 0 0 1mm;
    text-align: center;
    font-size: 15pt;
    font-weight: 600;
  }
}

.slip-qr {
  position: absolute;
  top: 0;
  right: 0;
}

.slip-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5mm 3mm;
  padding-right: 17mm;
}

.slip-materials {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  text-align: center;

  th,
  td {
    padding: 0.5mm 0.8mm;
    border: 1px solid #000;
  }

  tr {
    height: 5mm;
  }

  .material-name,
  .slip-comments {
    text-align: left;
  }
}

.slip-signatures {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2mm;
  margin-top: 1.5mm;

  div {
    display: flex;
  }

  span {
    min-width: 0;
    width: 35mm;
    border-bottom: 1px solid #000;
  }
}

@media print {
  @page adjustment-order {
    size: 254mm 94mm;
    margin: 0;
  }

  :global(html:has(> body > #adjustment-order-print)),
  :global(body:has(> #adjustment-order-print)) {
    height: auto;
    margin: 0;
    padding: 0;
    overflow: visible;
  }

  .print-area {
    page: adjustment-order;
    max-height: none;
    overflow: visible;
  }

  .adjustment-slip {
    margin: 0;
    outline: none;
    break-inside: avoid;
  }

  .adjustment-slip + .adjustment-slip {
    break-before: page;
  }

  .slip-content {
    zoom: var(--print-scale, 1);
  }
}
</style>
