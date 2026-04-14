<template>
  <el-dialog
    v-model="visible"
    width="640px"
    :show-close="true"
    :close-on-click-modal="false"
    top="4vh"
  >
    <!-- 顶部：大题题号 + 题目名称 + 附加题 -->
    <div class="bfq-top">
      <div class="top-field">
        <span class="field-label">大题题号：</span>
        <el-select v-model="form.sectionLabel" style="width:90px">
          <el-option v-for="l in SECTION_LABELS" :key="l" :label="l" :value="l" />
        </el-select>
      </div>
      <div class="top-field">
        <span class="field-label">题目：</span>
        <el-input v-model="form.questionName" style="width:180px" />
      </div>
      <el-checkbox v-model="form.isAddition">附加题</el-checkbox>
    </div>

    <!-- Tab：短填空 / 长填空 -->
    <div class="bfq-tabs">
      <span class="bfq-tab" :class="{ active: form.bfqType === 1 }" @click="form.bfqType = 1">添加短填空</span>
      <span class="bfq-tab" :class="{ active: form.bfqType === 2 }" @click="form.bfqType = 2">添加长填空</span>
    </div>

    <!-- 分段批量设置 -->
    <div class="segments">
      <div class="segment-row" v-for="(seg, si) in form.segments" :key="si">
        <span class="seg-text">从</span>
        <el-input-number v-model="seg.from" :min="1" :max="999" :controls="false" class="seg-num" @change="onSegChange(si)" />
        <span class="seg-text">题到</span>
        <el-input-number v-model="seg.to" :min="seg.from" :max="999" :controls="false" class="seg-num" @change="onSegChange(si)" />
        <span class="seg-text">题，每空</span>
        <el-input-number v-model="seg.score" :min="0" :step="0.5" :precision="1" :controls="false" class="seg-score" @change="syncItems" />
        <span class="seg-text">分，每题</span>
        <el-input-number v-model="seg.vacate" :min="1" :max="20" :controls="false" class="seg-num" @change="syncItems" />
        <span class="seg-text">空</span>
        <el-button v-if="form.segments.length > 1" circle size="small" class="seg-del" @click="removeSeg(si)">✕</el-button>
      </div>
    </div>

    <div class="add-seg" @click="addSeg">+ 分段添加小题</div>

    <!-- 每题列表 -->
    <div class="item-list">
      <div class="item-row" v-for="item in form.items" :key="item.qNum">
        <span class="item-arrow">▶</span>
        <span class="item-label">题{{ item.qNum }} 共</span>
        <el-input-number v-model="item.vacate" :min="1" :max="20" :controls="false" class="item-num" @change="recalc" />
        <span class="item-label">空 每空</span>
        <el-input-number v-model="item.score" :min="0" :step="0.5" :precision="1" :controls="false" class="item-score" @change="recalc" />
        <span class="item-label">分 共{{ (item.vacate * item.score).toFixed(1).replace(/\.0$/, '') }}分</span>
        <span class="item-add" @click="addSubItem(item.qNum)">+ 添加小题</span>
        <span class="item-del" @click="removeItem(item.qNum)">−</span>
      </div>
    </div>

    <!-- 底部：每行展示 + 小题显示分数 -->
    <div class="bfq-bottom">
      <span class="field-label">每行展示</span>
      <el-select v-model="form.blanksPerRow" style="width:70px">
        <el-option v-for="n in [1,2,3,4,5,6]" :key="n" :label="n" :value="n" />
      </el-select>
      <span class="field-label">空</span>
      <el-checkbox v-model="form.showScore" style="margin-left:16px">小题显示分数</el-checkbox>
    </div>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSubmit">确认</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { useUiStore } from '@/store/uiStore'
import { useCardStore } from '@/store/cardStore'
import { nanoid } from '@/utils/nanoid'
import type { BFQQuestion, BFQItem } from '@/types'
import { QuestionType } from '@/constants/questionTypes'

const uiStore = useUiStore()
const cardStore = useCardStore()
const visible = ref(false)

const SECTION_LABELS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']

interface Seg { from: number; to: number; score: number; vacate: number }

const form = reactive({
  sectionLabel: '二',
  questionName: '填空题',
  isAddition: false,
  bfqType: 1 as 1 | 2,
  blanksPerRow: 4,
  showScore: false,
  segments: [{ from: 1, to: 20, score: 2, vacate: 1 }] as Seg[],
  items: [] as Array<{ qNum: number; vacate: number; score: number }>,
})

syncItems()

watch(() => uiStore.modal, (modal) => {
  if (modal.type !== 'bfq') return
  if (modal.editId) {
    const existing = cardStore.questions.find(q => q.id === modal.editId) as BFQQuestion | undefined
    if (existing) loadFromQuestion(existing)
  } else {
    resetForm(modal.nextStartNum ?? 1)
  }
  visible.value = true
}, { deep: true })

watch(visible, (v) => { if (!v) uiStore.closeModal() })

function resetForm(startNum = 1) {
  form.sectionLabel = '二'
  form.questionName = '填空题'
  form.isAddition = false
  form.bfqType = 1
  form.blanksPerRow = 4
  form.showScore = false
  form.segments = [{ from: startNum, to: startNum + 19, score: 2, vacate: 1 }]
  syncItems()
}

function loadFromQuestion(q: BFQQuestion) {
  form.sectionLabel = q.sectionLabel ?? '二'
  form.questionName = q.questionName ?? '填空题'
  form.isAddition = q.isAddition ?? false
  form.bfqType = q.bfqType
  form.blanksPerRow = q.blanksPerRow
  form.showScore = q.showScore ?? false
  form.segments = q.segments?.length ? q.segments.map(s => ({ ...s })) : [{ from: 1, to: q.count, score: q.items[0]?.score ?? 2, vacate: q.items[0]?.vacate ?? 1 }]
  form.items = q.items.map(it => ({ qNum: it.qNum, vacate: it.vacate, score: it.score }))
}

function onSegChange(si: number) {
  if (form.segments[si].from > form.segments[si].to) form.segments[si].to = form.segments[si].from
  syncItems()
}

function syncItems() {
  const map = new Map<number, { vacate: number; score: number }>()
  for (const seg of form.segments) {
    for (let n = seg.from; n <= seg.to; n++) {
      map.set(n, { vacate: seg.vacate, score: seg.score })
    }
  }
  const nums = Array.from(map.keys()).sort((a, b) => a - b)
  form.items = nums.map(n => ({ qNum: n, ...map.get(n)! }))
}

function recalc() { /* totalScore 在 submit 时计算 */ }

function addSeg() {
  const last = form.segments[form.segments.length - 1]
  form.segments.push({ from: last.to + 1, to: last.to + 5, score: 2, vacate: 1 })
  syncItems()
}

function removeSeg(si: number) {
  form.segments.splice(si, 1)
  syncItems()
}

function addSubItem(qNum: number) {
  // 在该题后插入一个子题（题号相同，序号递增）
  const idx = form.items.findIndex(it => it.qNum === qNum)
  if (idx !== -1) {
    form.items.splice(idx + 1, 0, { qNum, vacate: 1, score: form.items[idx].score })
  }
}

function removeItem(qNum: number) {
  form.items = form.items.filter(it => it.qNum !== qNum)
}

function handleSubmit() {
  const items: BFQItem[] = form.items.map(it => ({
    qNum: it.qNum,
    vacate: it.vacate,
    score: it.score,
  }))

  const totalScore = items.reduce((s, it) => s + it.vacate * it.score, 0)
  const defaultTitle = `<p>${form.questionName}（${totalScore}分）</p>`
  const editId = uiStore.modal.editId

  // 生成初始 richText，带行结构（richTextContent），对齐原始工程 getBFQItem
  // 每行 pHeight 固定 9mm（CardStyle.Line_Height），图片/表格由用户编辑后实测更新
  const richText = buildInitialRichText(items, form.blanksPerRow, form.showScore)

  const data: Partial<BFQQuestion> = {
    bfqType: form.bfqType,
    startNum: items[0]?.qNum ?? 1,
    count: items.length,
    blanksPerRow: form.blanksPerRow,
    showScore: form.showScore,
    isAddition: form.isAddition,
    sectionLabel: form.sectionLabel,
    questionName: form.questionName,
    segments: form.segments.map(s => ({ ...s })),
    items,
    totalScore,
    richText,
  }

  if (editId) {
    cardStore.updateQuestion(editId, data as any)
  } else {
    const q: BFQQuestion = {
      id: nanoid(),
      type: 'BFQ',
      index: cardStore.questions.length,
      title: defaultTitle,
      richText: [],
      ...data,
    } as BFQQuestion
    cardStore.addQuestion(q)
  }

  visible.value = false
}

/**
 * 生成填空题初始 richText，带完整行结构
 * 对齐原始工程 getBFQItem：每行一个 <p>，pHeight 固定 9mm
 */
function buildInitialRichText(
  items: BFQItem[],
  blanksPerRow: number,
  showScore: boolean
): import('@/types').RichText[] {
  const LINE_H = 9  // mm，对齐 CardStyle.Line_Height
  const PADDING_TOP = 2  // mm

  const solidLine = `<a style="border-bottom:1px solid #333;text-decoration:none;">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</a>`
  const colGap = `&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;`

  const allBlanks: Array<{ qNum: number; blankIdx: number; score: number }> = []
  for (const item of items) {
    for (let b = 0; b < item.vacate; b++) {
      allBlanks.push({ qNum: item.qNum, blankIdx: b, score: item.score })
    }
  }

  const richTextContent: Array<{ content: string; pHeight: number }> = []
  for (let i = 0; i < allBlanks.length; i += blanksPerRow) {
    const rowBlanks = allBlanks.slice(i, i + blanksPerRow)
    let line = ''
    rowBlanks.forEach((blank, idx) => {
      const numStr = blank.blankIdx === 0
        ? `${blank.qNum}${showScore ? `(${blank.score}分)` : ''}.`
        : ''
      line += numStr + solidLine
      if (idx < rowBlanks.length - 1) line += colGap
    })
    richTextContent.push({ content: `<p>${line}</p>`, pHeight: LINE_H })
  }

  const content = richTextContent.map(l => l.content).join('')
  const height = richTextContent.length * LINE_H + PADDING_TOP

  return [{ key: '0_0', content, height, richTextContent, fullRichTextContent: richTextContent }]
}
</script>

<style scoped>
.bfq-top {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.top-field { display: flex; align-items: center; gap: 6px; }
.field-label { font-size: 13px; white-space: nowrap; color: #303133; }

.bfq-tabs {
  display: flex;
  border-bottom: 1px solid #e4e7ed;
  margin-bottom: 14px;
}
.bfq-tab {
  padding: 8px 20px;
  font-size: 14px;
  cursor: pointer;
  color: #606266;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
}
.bfq-tab.active { color: #409eff; border-bottom-color: #409eff; font-weight: 500; }

.segments { display: flex; flex-direction: column; gap: 8px; margin-bottom: 8px; }
.segment-row { display: flex; align-items: center; gap: 6px; font-size: 13px; }
.seg-text { white-space: nowrap; color: #303133; }
.seg-num { width: 64px; }
.seg-score { width: 72px; }
.seg-del { width: 24px; height: 24px; padding: 0; font-size: 12px; border-color: #dcdfe6; color: #909399; }

.add-seg { color: #409eff; font-size: 13px; cursor: pointer; margin-bottom: 12px; user-select: none; }
.add-seg:hover { opacity: 0.8; }

.item-list {
  max-height: 220px;
  overflow-y: auto;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 12px;
}
.item-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 13px;
  border-bottom: 1px solid #f5f7fa;
}
.item-row:last-child { border-bottom: none; }
.item-arrow { color: #409eff; font-size: 11px; }
.item-label { white-space: nowrap; color: #606266; }
.item-num { width: 60px; }
.item-score { width: 64px; }
.item-add { color: #409eff; cursor: pointer; margin-left: auto; white-space: nowrap; font-size: 12px; }
.item-add:hover { opacity: 0.8; }
.item-del { color: #409eff; cursor: pointer; font-size: 16px; font-weight: bold; padding: 0 4px; }

.bfq-bottom {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}
</style>
