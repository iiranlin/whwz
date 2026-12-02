<template>
  <ep-dialog v-model="visible" title="打印" width="580px" top="5vh" append-to-body>
    <div v-if="!pages.length" class="print-status" role="status">
      {{ loading ? '正在加载出库单…' : statusMessage }}
    </div>
    <div id="outbound-slip-print" ref="printArea" class="print-area">
      <section v-for="(page, index) in pages" :key="index" class="outbound-slip">
        <div class="slip-content">
          <header class="slip-header">
            <h1>出库单</h1>
            <qr-code-component
              v-if="page.order.obCode"
              class="slip-qr"
              :text="page.order.obCode"
              :size="64"
              :margin="4"
              render-as="svg"
            />
            <div class="slip-heading">
              <div>出库单号：{{ page.order.obCode }}</div>
              <div>制单日期：{{ printDate }}</div>
              <div v-if="page.count > 1">明细：{{ page.number }} / {{ page.count }}</div>
            </div>
          </header>

          <dl class="slip-fields">
            <div><dt>领料部门</dt><dd>{{ page.order.pleaseDeptName || page.order.deptName || page.order.teamName }}</dd></div>
            <div><dt>物资编号</dt><dd>{{ page.detail.matlCode }}</dd></div>
            <div><dt>用料地区</dt><dd>{{ page.order.plantName }}</dd></div>
            <div><dt>仓库</dt><dd>{{ page.order.depotName }}</dd></div>
            <div class="full-width"><dt>物资名称</dt><dd>{{ page.detail.matlName }}</dd></div>
            <div class="full-width"><dt>规格型号</dt><dd>{{ page.detail.matlType }}</dd></div>
            <div class="full-width"><dt>单位</dt><dd>{{ page.order.unitName }}</dd></div>
            <div class="full-width"><dt>单台设备</dt><dd>{{ page.order.idsName }}</dd></div>
          </dl>

          <table class="slip-amounts">
            <thead>
              <tr>
                <th scope="col">计量单位</th>
                <th scope="col">数量</th>
                <th scope="col">库存单价</th>
                <th scope="col">金额</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{{ page.detail.matlUnit }}</td>
                <td>{{ formatNumber(page.detail.outNum, 4) }}</td>
                <td>{{ formatNumber(page.detail.price, 2) }}</td>
                <td>{{ formatNumber(page.detail.outAmount, 2) }}</td>
              </tr>
            </tbody>
          </table>

          <div v-if="page.number === page.count" class="slip-summary">
            <div>备注：{{ page.order.comments }}</div>
            <div>单据合计：{{ page.total }}</div>
          </div>

          <footer class="slip-signatures">
            <div>制单人：<span>{{ page.order.makerName }}</span></div>
            <div>收料人：<span>{{ page.order.receiveName }}</span></div>
            <div>发料人：<span>{{ page.order.noteName }}</span></div>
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
import { rmstorInternalprintList } from '@/api/rmstor/outbound-maintenance'
import { parseTime } from '@/utils/generalMethod'

const visible = ref(false)
const loading = ref(false)
const statusMessage = ref('')
const orders = ref([])
const printArea = ref(null)
const printDate = ref('')
const printSetting = { id: 'outbound-slip-print', popTitle: '材料领用单' }
let requestVersion = 0

const pages = computed(() => orders.value.flatMap(order => {
  const details = order.rmstorOutBoundDtDTOList || []
  const total = details.reduce((sum, detail) => sum + Number(detail.outAmount ?? 0), 0).toFixed(2)

  return details.map((detail, index) => ({
    order,
    detail,
    number: index + 1,
    count: details.length,
    total,
  }))
}))

function formatNumber(value, digits) {
  return value == null || value === '' ? '' : Number(value).toFixed(digits)
}

function fitPrintPages() {
  // 极长的字段按整联缩小，避免截断或额外占用一联纸。
  for (const slip of printArea.value.children) {
    const content = slip.firstElementChild
    const style = getComputedStyle(slip)
    const contentHeight = content.getBoundingClientRect().height
    const availableHeight = parseFloat(style.minHeight) - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
    const scale = Math.min(1, availableHeight / contentHeight)
    content.style.setProperty('--print-scale', scale)
  }
}

async function show(ids) {
  const version = ++requestVersion
  visible.value = true
  loading.value = true
  orders.value = []
  printDate.value = parseTime(new Date(), '{y}-{m}-{d}')

  try {
    const { data } = await rmstorInternalprintList(ids)
    if (version !== requestVersion) return

    const orderPositions = new Map(ids.map((id, index) => [String(id), index]))
    const positionOf = order => orderPositions.get(String(order.obmtId ?? order.id)) ?? ids.length
    orders.value = (data || []).slice().sort((a, b) => positionOf(a) - positionOf(b))
    statusMessage.value = '所选出库单没有可打印的物料明细。'
  } catch {
    if (version === requestVersion) statusMessage.value = '出库单加载失败，请关闭后重试。'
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

.outbound-slip {
  box-sizing: border-box;
  width: 120mm;
  min-height: 93mm;
  margin: 0 auto 12px;
  padding: 5mm 9mm;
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
  min-height: 17mm;

  h1 {
    margin: 0 0 1mm;
    text-align: center;
    font-size: 15pt;
    font-weight: 600;
  }
}

.slip-heading {
  padding-right: 19mm;
}

.slip-qr {
  position: absolute;
  top: 0;
  right: 0;
}

.slip-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6mm 3mm;
  margin: 1mm 0 2mm;

  div {
    display: flex;
    align-items: baseline;
    gap: 1mm;
  }

  dt {
    flex: 0 0 15mm;
  }

  dd {
    flex: 1;
    min-width: 0;
    margin: 0;
    border-bottom: 1px solid #000;
  }
}

.full-width {
  grid-column: 1 / -1;
}

.slip-amounts {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  text-align: center;

  th,
  td {
    width: 25%;
    padding: 1mm;
    border: 1px solid #000;
  }
}

.slip-summary,
.slip-signatures {
  display: grid;
  gap: 2mm;
  margin-top: 2mm;
}

.slip-summary {
  grid-template-columns: minmax(0, 1fr) minmax(0, 32mm);

  div:last-child {
    text-align: right;
  }
}

.slip-signatures {
  grid-template-columns: repeat(3, minmax(0, 1fr));

  div {
    display: flex;
    align-items: baseline;
  }

  span {
    flex: 1;
    min-width: 0;
    border-bottom: 1px solid #000;
  }
}

@media print {
  @page outbound-material-slip {
    size: 120mm 94mm;
    margin: 0;
  }

  :global(html:has(> body > #outbound-slip-print)),
  :global(body:has(> #outbound-slip-print)) {
    height: auto;
    margin: 0;
    padding: 0;
    overflow: visible;
  }

  .print-area {
    page: outbound-material-slip;
    max-height: none;
    overflow: visible;
  }

  .outbound-slip {
    margin: 0;
    outline: none;
    break-inside: avoid;
  }

  .outbound-slip + .outbound-slip {
    break-before: page;
  }

  .slip-content {
    zoom: var(--print-scale, 1);
  }
}
</style>
