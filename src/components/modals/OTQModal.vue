<template>
  <el-dialog
    v-model="visible"
    width="680px"
    :show-close="true"
    :close-on-click-modal="false"
    class="otq-dialog"
    top="6vh"
  >
    <!-- 顶部：大题题号 + 题目名称 -->
    <div class="otq-top">
      <div class="top-field">
        <span class="field-label">大题题号：</span>
        <el-select v-model="form.sectionLabel" style="width:90px">
          <el-option v-for="l in SECTION_LABELS" :key="l" :label="l" :value="l" />
        </el-select>
      </div>
      <div class="top-field">
        <span class="field-label">题目：</span>
        <el-input v-model="form.questionName" placeholder="选择题" style="width:200px" />
      </div>
    </div>

    <!-- Tab：单选 / 多选 / 判断 -->
    <div class="otq-tabs">
      <span
        v-for="tab in TABS"
        :key="tab.value"
        class="otq-tab"
        :class="{ active: form.otqType === tab.value }"
        @click="switchType(tab.value)"
      >{{ tab.label }}</span>
    </div>

    <!-- 分段列表 -->
    <div class="segments">
      <div class="segment-row" v-for="(seg, si) in form.segments" :key="si">
        <span class="seg-text">从</span>
        <el-input-number v-model="seg.from" :min="1" :max="999" :controls="false" class="seg-num" @change="onSegChange(si)" />
        <span class="seg-text">题到</span>
        <el-input-number v-model="seg.to" :min="seg.from" :max="999" :controls="false" class="seg-num" @change="onSegChange(si)" />
        <span class="seg-text">题，每题</span>
        <el-input-number v-model="seg.score" :min="0" :step="0.5" :precision="1" :controls="false" class="seg-score" @change="syncItems" />
        <span class="seg-text">分，每题</span>
        <el-input-number
          v-if="form.otqType !== 0"
          v-model="seg.opCount"
          :min="2" :max="8" :controls="false"
          class="seg-num"
          @change="syncItems"
        />
        <span v-if="form.otqType !== 0" class="seg-text">个选项</span>
        <el-button
          v-if="form.segments.length > 1"
          circle
          size="small"
          class="seg-del"
          @click="removeSeg(si)"
        >✕</el-button>
      </div>
    </div>

    <!-- 分段添加 -->
    <div class="add-seg" @click="addSeg">+ 分段添加小题</div>

    <!-- 题目列表 -->
    <div class="item-list">
      <div class="item-row" v-for="item in form.items" :key="item.qNum">
        <span class="item-num">{{ item.qNum }}</span>
        <el-input-number
          v-model="item.score"
          :min="0" :step="0.5" :precision="1" :controls="false"
          class="item-score"
          @change="recalcTotal"
        />
        <span class="item-text">分</span>
        <el-input-number
          v-if="form.otqType !== 0"
          v-model="item.opCount"
          :min="2" :max="8" :controls="false"
          class="item-opcount"
        />
        <span v-if="form.otqType !== 0" class="item-text">个选项</span>
      </div>
    </div>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSubmit">确认</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import { useUiStore } from '@/store/uiStore'
import { useCardStore } from '@/store/cardStore'
import { nanoid } from '@/utils/nanoid'
import type { OTQQuestion, OTQItem } from '@/types'
import { QuestionType } from '@/constants/questionTypes'

const uiStore = useUiStore()
const cardStore = useCardStore()
const visible = ref(false)

const SECTION_LABELS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
const TABS = [
  { label: '单选题', value: 1 },
  { label: '多选题', value: 2 },
  { label: '判断题', value: 0 },
]

interface Segment { from: number; to: number; score: number; opCount: number }

const form = reactive({
  sectionLabel: '一',
  questionName: '选择题',
  otqType: 1,
  segments: [{ from: 1, to: 10, score: 1, opCount: 4 }] as Segment[],
  items: [] as Array<{ qNum: number; score: number; opCount: number }>,
})

// 初始化 items
syncItems()

watch(() => uiStore.modal, (modal) => {
  if (modal.type !== 'otq') return
  const editId = modal.editId
  if (editId) {
    // 编辑模式：从 store 读取已有题目数据回填
    const existing = cardStore.questions.find(q => q.id === editId) as OTQQuestion | undefined
    if (existing) {
      loadFromQuestion(existing)
    }
  } else {
    resetForm(modal.nextStartNum ?? 1)
  }
  visible.value = true
}, { deep: true })
watch(visible, (v) => { if (!v) uiStore.closeModal() })

function resetForm(startNum = 1) {
  form.sectionLabel = '一'
  form.questionName = '选择题'
  form.otqType = 1
  form.segments = [{ from: startNum, to: startNum + 9, score: 1, opCount: 4 }]
  syncItems()
}

/** 从已有题目数据回填表单（直接读存储的字段，无需反推） */
function loadFromQuestion(q: OTQQuestion) {
  form.otqType = q.otqType
  form.sectionLabel = q.sectionLabel ?? '一'
  form.questionName = q.questionName ?? '选择题'
  form.segments = q.segments?.length
    ? q.segments.map(s => ({ ...s }))
    : [{ from: q.startNum, to: q.startNum + q.count - 1, score: q.items[0]?.score ?? 1, opCount: q.optionCount }]
  form.items = q.items.map(it => ({ qNum: it.qNum, score: it.score, opCount: it.opCount }))
}

function switchType(type: number) {
  form.otqType = type
  syncItems()
}

function onSegChange(si: number) {
  // 保证 from <= to
  if (form.segments[si].from > form.segments[si].to) {
    form.segments[si].to = form.segments[si].from
  }
  syncItems()
}

/** 根据所有分段重新生成 items 列表 */
function syncItems() {
  const map = new Map<number, { score: number; opCount: number }>()
  for (const seg of form.segments) {
    for (let n = seg.from; n <= seg.to; n++) {
      map.set(n, { score: seg.score, opCount: form.otqType === 0 ? 2 : seg.opCount })
    }
  }
  const nums = Array.from(map.keys()).sort((a, b) => a - b)
  form.items = nums.map(n => ({ qNum: n, ...map.get(n)! }))
}

function recalcTotal() { /* totalScore 在 submit 时计算 */ }

function addSeg() {
  const last = form.segments[form.segments.length - 1]
  form.segments.push({ from: last.to + 1, to: last.to + 5, score: 1, opCount: 4 })
  syncItems()
}

function removeSeg(si: number) {
  form.segments.splice(si, 1)
  syncItems()
}

function handleSubmit() {
  const items: OTQItem[] = form.items.map(it => ({
    qNum: it.qNum,
    opCount: it.opCount,
    type: form.otqType,
    score: it.score,
  }))

  const totalScore = items.reduce((s, i) => s + i.score, 0)
  const startNum = items[0]?.qNum ?? 1
  const editId = uiStore.modal.editId

  if (editId) {
    cardStore.updateQuestion(editId, {
      otqType: form.otqType,
      startNum,
      count: items.length,
      optionCount: form.otqType === 0 ? 2 : (form.segments[0]?.opCount ?? 4),
      items,
      totalScore,
      sectionLabel: form.sectionLabel,
      questionName: form.questionName,
      segments: form.segments.map(s => ({ ...s })),
    } as any)
  } else {
    const defaultTitle = `<p>${form.questionName}（${totalScore}分）</p>`
    const question: OTQQuestion = {
      id: nanoid(),
      type: 'OTQ',
      index: cardStore.questions.length,
      title: defaultTitle,
      richText: [],
      totalScore,
      otqType: form.otqType,
      startNum,
      count: items.length,
      optionCount: form.otqType === 0 ? 2 : (form.segments[0]?.opCount ?? 4),
      groupSize: 5,
      items,
      sectionLabel: form.sectionLabel,
      questionName: form.questionName,
      segments: form.segments.map(s => ({ ...s })),
    }
    cardStore.addQuestion(question)
  }

  visible.value = false
}
</script>

<style scoped>
.otq-top {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 16px;
}
.top-field { display: flex; align-items: center; gap: 6px; }
.field-label { font-size: 13px; white-space: nowrap; }

/* Tabs */
.otq-tabs {
  display: flex;
  border-bottom: 1px solid #e4e7ed;
  margin-bottom: 16px;
}
.otq-tab {
  padding: 8px 24px;
  font-size: 14px;
  cursor: pointer;
  color: #606266;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  transition: all 0.2s;
}
.otq-tab.active {
  color: #409eff;
  border-bottom-color: #409eff;
  font-weight: 500;
}

/* 分段行 */
.segments { display: flex; flex-direction: column; gap: 8px; margin-bottom: 8px; }
.segment-row { display: flex; align-items: center; gap: 6px; font-size: 13px; }
.seg-text { white-space: nowrap; color: #303133; }
.seg-num { width: 64px; }
.seg-score { width: 72px; }
.seg-del {
  width: 24px; height: 24px;
  padding: 0;
  font-size: 12px;
  border-color: #dcdfe6;
  color: #909399;
  margin-left: 4px;
}

/* 分段添加 */
.add-seg {
  color: #409eff;
  font-size: 13px;
  cursor: pointer;
  margin-bottom: 12px;
  user-select: none;
}
.add-seg:hover { opacity: 0.8; }

/* 题目列表 */
.item-list {
  max-height: 240px;
  overflow-y: auto;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}
.item-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  font-size: 13px;
  border-bottom: 1px solid #f5f7fa;
}
.item-row:last-child { border-bottom: none; }
.item-num { width: 28px; color: #303133; font-weight: 500; }
.item-score { width: 64px; }
.item-opcount { width: 56px; }
.item-text { white-space: nowrap; color: #606266; }
</style>
