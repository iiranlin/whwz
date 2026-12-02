<template>
  <ep-dialog v-model="visible" title="打印" width="1040px" top="5vh" append-to-body>
    <div v-if="!pages.length" class="print-status" role="status">
      {{ loading ? '正在加载入库单…' : statusMessage }}
    </div>
    <div id="purchase-receipt-print" ref="printArea" class="print-area">
      <section v-for="(page, pageIndex) in pages" :key="pageIndex" class="receipt">
        <div class="receipt-content">
          <header class="receipt-header">
            <h1>入库单</h1>
            <qr-code-component
              v-if="page.order.ibBillCode"
              class="receipt-qr"
              :text="page.order.ibBillCode"
              :size="56"
              :margin="4"
              render-as="svg"
            />
            <div class="receipt-fields">
              <div>供应单位：{{ page.order.supUnitName }}</div>
              <div>入库单号：{{ page.order.ibBillCode }}</div>
              <div>制单日期：{{ parseTime(page.order.orderDate, '{y}-{m}-{d}') }}</div>
              <div>入库单位：{{ page.order.unitName }}</div>
              <div>仓库：{{ page.order.depotName }}</div>
              <div>用料地区：{{ page.order.plantName }}</div>
              <div>供货单号：{{ page.order.refBillCode }}</div>
              <div>发票号：{{ page.order.invoiceCode }}</div>
              <div v-if="page.pageCount > 1">联次：{{ page.pageNumber }} / {{ page.pageCount }}</div>
            </div>
          </header>

          <table class="receipt-materials">
            <colgroup>
              <col v-for="column in detailColumns" :key="column.key" :style="{ width: column.width }">
            </colgroup>
            <colgroup span="2"></colgroup>
            <colgroup span="2"></colgroup>
            <thead>
              <tr>
                <th v-for="column in detailColumns" :key="column.key" rowspan="2" scope="col">{{ column.label }}</th>
                <th colspan="2" scope="colgroup">采购</th>
                <th colspan="2" scope="colgroup">入库</th>
              </tr>
              <tr>
                <th v-for="column in amountColumns" :key="column.key" scope="col">{{ column.label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(detail, index) in page.rows" :key="index">
                <td>{{ detail ? page.offset + index + 1 : '' }}</td>
                <td v-for="column in materialColumns" :key="column.key">
                  {{ detail && (column.formatter ? column.formatter(detail[column.prop]) : detail[column.prop]) }}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <th colspan="6" scope="row">{{ page.last ? '整单合计' : '' }}</th>
                <td></td>
                <td>{{ page.last ? page.purchaseTotal : '' }}</td>
                <td></td>
                <td>{{ page.last ? page.receiptTotal : '' }}</td>
              </tr>
            </tfoot>
          </table>

          <div v-if="page.last" class="receipt-notes">
            <div>备注：{{ page.order.comments }}</div>
            <div>运费：{{ formatAmount(page.order.freightAmount) }}</div>
            <div>杂费：{{ formatAmount(page.order.extrasAmount) }}</div>
            <div>税额：{{ formatAmount(page.order.incotaxAmount) }}</div>
          </div>

          <footer class="receipt-signatures">
            <div>制单人：<span>{{ page.order.bmName }}</span></div>
            <div>收料人：<span>{{ page.order.dmName }}</span></div>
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
import { batchGetInbound } from '@/api/rmstor/inbound'
import { parseTime } from '@/utils/generalMethod'
import { printMatlTableJson } from '../tableJson'

const rowsPerPage = 5
const [codeColumn, nameColumn, unitColumn, quantityColumn, ...amountColumns] = printMatlTableJson
const detailColumns = [
  { key: 'sequence', label: '序号', width: '4%' },
  { ...codeColumn, width: '10%' },
  { ...nameColumn, label: '物资名称', width: '22%' },
  { key: 'matlType', prop: 'matlType', label: '规格型号', width: '12%' },
  { ...unitColumn, width: '6%' },
  { ...quantityColumn, width: '10%' },
]
const materialColumns = [...detailColumns.slice(1), ...amountColumns]
const formatAmount = amountColumns.find(column => column.key === 'stkAmount').formatter
const printSetting = { id: 'purchase-receipt-print', popTitle: '入库单' }

const visible = ref(false)
const loading = ref(false)
const statusMessage = ref('')
const printArea = ref(null)
const orders = ref([])
let requestVersion = 0

const pages = computed(() => orders.value.flatMap(order => {
  const details = order.inBoundDts || []
  const pageCount = Math.max(1, Math.ceil(details.length / rowsPerPage))
  const purchaseTotal = sumAmount(details, 'stkAmount')
  const receiptTotal = sumAmount(details, 'standardAmount')

  return Array.from({ length: pageCount }, (_, index) => {
    const offset = index * rowsPerPage
    return {
      order,
      pageCount,
      pageNumber: index + 1,
      offset,
      rows: Array.from({ length: rowsPerPage }, (_, row) => details[offset + row]),
      last: index + 1 === pageCount,
      purchaseTotal,
      receiptTotal,
    }
  })
}))

function sumAmount(details, field) {
  return formatAmount(details.reduce((sum, detail) => sum + Number(detail[field] ?? 0), 0))
}

function fitPrintPages() {
  // 长规格或备注可换行，整联过高时统一缩小，保留完整内容。
  for (const receipt of printArea.value.children) {
    const content = receipt.firstElementChild
    const style = getComputedStyle(receipt)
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

  try {
    const { data } = await batchGetInbound(ids)
    if (version !== requestVersion) return

    const positions = new Map(ids.map((id, index) => [String(id), index]))
    const positionOf = order => positions.get(String(order.ibmtId ?? order.id)) ?? ids.length
    orders.value = (data || []).slice().sort((a, b) => positionOf(a) - positionOf(b))
    statusMessage.value = '未找到可打印的入库单。'
  } catch {
    if (version === requestVersion) statusMessage.value = '入库单加载失败，请关闭后重试。'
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

.receipt {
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

.receipt-header {
  position: relative;
  margin-bottom: 1.5mm;

  h1 {
    margin: 0 0 1mm;
    text-align: center;
    font-size: 15pt;
    font-weight: 600;
  }
}

.receipt-qr {
  position: absolute;
  top: 0;
  right: 0;
}

.receipt-fields {
  display: grid;
  grid-template-columns: 1.3fr 1fr 0.85fr;
  gap: 0.5mm 3mm;
  padding-right: 17mm;
}

.receipt-materials {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  text-align: center;

  th,
  td {
    padding: 0.5mm 0.8mm;
    border: 1px solid #000;
  }

  tbody tr,
  tfoot tr {
    height: 5mm;
  }

  tbody td:nth-child(3),
  tbody td:nth-child(4) {
    text-align: left;
  }
}

.receipt-notes,
.receipt-signatures {
  display: grid;
  gap: 2mm;
  margin-top: 1.5mm;
}

.receipt-notes {
  grid-template-columns: minmax(0, 1fr) repeat(3, minmax(0, 26mm));
}

.receipt-signatures {
  grid-template-columns: repeat(3, minmax(0, 1fr));

  div {
    display: flex;
  }

  span {
    width: 35mm;
    border-bottom: 1px solid #000;
  }
}

@media print {
  @page purchase-receipt {
    size: 254mm 94mm;
    margin: 0;
  }

  :global(html:has(> body > #purchase-receipt-print)),
  :global(body:has(> #purchase-receipt-print)) {
    height: auto;
    margin: 0;
    padding: 0;
    overflow: visible;
  }

  .print-area {
    page: purchase-receipt;
    max-height: none;
    overflow: visible;
  }

  .receipt {
    margin: 0;
    outline: none;
    break-inside: avoid;
  }

  .receipt + .receipt {
    break-before: page;
  }

  .receipt-content {
    zoom: var(--print-scale, 1);
  }
}
</style>
