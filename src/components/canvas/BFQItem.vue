<template>
  <div
    class="list-group-item bfq-item"
    :class="{ selected: isSelected }"
    @click.stop="uiStore.selectQuestion(question.id)"
  >
    <!-- hover 操作区 -->
    <ul class="btnSetting" @click.stop>
      <li>
        <el-button size="small" type="primary" plain @click.stop="handleEdit">编辑</el-button>
        <el-button size="small" type="danger" plain @click.stop="handleDelete">删除</el-button>
      </li>
    </ul>

    <!-- 富文本标题（仅第一片段显示） -->
    <div v-if="isFirst" class="question-title-richEditor">
      <RichTitleEditor
        :editor-id="`editor-bfq-title-${question.id}`"
        :model-value="question.title"
        @update:model-value="(v: string) => cardStore.updateQuestion(question.id, { title: v })"
      />
    </div>

    <!-- 富文本内容区：独立 TinyMCE 实例，对应 richText[richTextIndex] -->
    <div class="question-content-richEditor">
      <RichTitleEditor
        :editor-id="`editor-bfq-content-${question.id}-${richTextIndex}`"
        :model-value="contentHtml"
        :height="contentHeight"
        @update:model-value="onContentChange"
        @blur:structured="onContentBlurStructured"
      />
    </div>

    <!-- 底部信息标注（仅第一片段显示） -->
    <div v-if="isFirst" class="bfq-info">
      [第{{ qNumList }}题][总分:{{ question.totalScore }}分]
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUiStore } from '@/store/uiStore'
import { useCardStore } from '@/store/cardStore'
import RichTitleEditor from './RichTitleEditor.vue'
import type { BFQQuestion, RichText } from '@/types'

const props = defineProps<{
  question: BFQQuestion
  richTextIndex?: number
  isFirst?: boolean
  lineRange?: { startLine: number; endLine: number }  // 行索引范围，从 fullRichTextContent 切片
}>()

const uiStore = useUiStore()
const cardStore = useCardStore()

const isSelected = computed(() => uiStore.selectedQuestionId === props.question.id)
const richTextIndex = computed(() => props.richTextIndex ?? 0)
const isFirst = computed(() => props.isFirst !== false)

const qNumList = computed(() => {
  const nums = [...new Set(props.question.items.map(it => it.qNum))]
  return nums.join(',')
})

/**
 * 按行范围生成填空题内容（无行结构时用于续页片段）
 */
function buildContentHtmlByRange(
  q: BFQQuestion,
  range: { startRow: number; endRow: number; perRow: number }
): string {
  const perRow = range.perRow || q.blanksPerRow || 4
  const allBlanks: Array<{ qNum: number; blankIdx: number; score: number }> = []
  for (const item of q.items) {
    for (let b = 0; b < item.vacate; b++) {
      allBlanks.push({ qNum: item.qNum, blankIdx: b, score: item.score })
    }
  }

  const solidLine = `<a style="border-bottom:1px solid #333;text-decoration:none;">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</a>`
  const colGap = `&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;`

  const rows: string[] = []
  // 只生成 startRow 到 endRow 范围内的行
  for (let rowIdx = range.startRow; rowIdx <= range.endRow; rowIdx++) {
    const startBlank = rowIdx * perRow
    const rowBlanks = allBlanks.slice(startBlank, startBlank + perRow)
    if (!rowBlanks.length) break

    let line = ''
    rowBlanks.forEach((blank, idx) => {
      const numStr = blank.blankIdx === 0
        ? `${blank.qNum}${q.showScore ? `(${blank.score}分)` : ''}.`
        : ''
      line += numStr + solidLine
      if (idx < rowBlanks.length - 1) line += colGap
    })
    rows.push(`<p>${line}</p>`)
  }
  return rows.join('')
}

/**
 * 生成填空题内容 HTML（全部行）
 * 对齐原始工程 getBFQItem：纯文本 + <a> 横线，不用 flex/table
 * 每行一个 <p>，题号直接写在行内，横线用 <a> 标签
 * TinyMCE 可以在任意位置编辑
 */
function buildContentHtml(q: BFQQuestion): string {
  const perRow = q.blanksPerRow || 4
  const allBlanks: Array<{ qNum: number; blankIdx: number; score: number }> = []
  for (const item of q.items) {
    for (let b = 0; b < item.vacate; b++) {
      allBlanks.push({ qNum: item.qNum, blankIdx: b, score: item.score })
    }
  }

  // 横线：对齐原始工程 addSolid.js，用 &nbsp; 填充宽度
  const solidLine = `<a style="border-bottom:1px solid #333;text-decoration:none;">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</a>`
  // 列间距
  const colGap = `&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;`

  const rows: string[] = []
  for (let i = 0; i < allBlanks.length; i += perRow) {
    const rowBlanks = allBlanks.slice(i, i + perRow)
    let line = ''
    rowBlanks.forEach((blank, idx) => {
      const numStr = blank.blankIdx === 0
        ? `${blank.qNum}${q.showScore ? `(${blank.score}分)` : ''}.`
        : ''
      line += numStr + solidLine
      if (idx < rowBlanks.length - 1) line += colGap
    })
    rows.push(`<p>${line}</p>`)
  }
  return rows.join('')
}

// 当前片段的 HTML 内容
// 有行范围时直接从 fullRichTextContent 切片，无需写回 store，彻底消除循环
const contentHtml = computed(() => {
  const fullLines = props.question.richText?.[0]?.fullRichTextContent

  // 续页片段：从 fullRichTextContent 按行范围切片
  if (props.lineRange && fullLines?.length) {
    return fullLines
      .slice(props.lineRange.startLine, props.lineRange.endLine + 1)
      .map(l => l.content)
      .join('')
  }

  // 第一片段：用 richText[0].content（由 BFQModal 或 blur 写入）
  const rt = props.question.richText?.[0]
  if (rt?.content) return rt.content

  // 初始 fallback
  return buildContentHtml(props.question)
})

// 内容高度（px）
const contentHeight = computed(() => {
  const LINE_H_PX = Math.round(9 * 96 / 25.4)  // 9mm → px at 96dpi ≈ 34px
  const PADDING_PX = Math.round(2 * 96 / 25.4)  // 2mm padding

  if (props.lineRange) {
    const fullLines = props.question.richText?.[0]?.fullRichTextContent
    if (fullLines?.length) {
      const segLines = fullLines.slice(props.lineRange.startLine, props.lineRange.endLine + 1)
      const heightMm = segLines.reduce((s, l) => s + (l.pHeight ?? 9), 0) + 2
      return Math.round(heightMm * 96 / 25.4)
    }
    const rowCount = props.lineRange.endLine - props.lineRange.startLine + 1
    return rowCount * LINE_H_PX + PADDING_PX
  }

  // 第一片段
  const rt = props.question.richText?.[0]
  if (rt?.height && rt.height > 0) return Math.round(rt.height * 96 / 25.4)

  const totalBlanks = props.question.items.reduce((s, it) => s + it.vacate, 0)
  const rowCount = Math.ceil(totalBlanks / (props.question.blanksPerRow || 4))
  return rowCount * LINE_H_PX + PADDING_PX
})

// 内容变化时实时同步 richText[0].content（仅第一片段，续页片段不需要）
function onContentChange(v: string) {
  if (props.lineRange) return  // 续页片段内容从 fullRichTextContent 切片，不需要保存
  const richText = [...(props.question.richText || [])]
  if (!richText[0]) return
  richText[0] = { ...richText[0], content: v }
  cardStore.updateQuestion(props.question.id, { richText } as any)
}

/**
 * 失焦时：用新的行数据替换 fullRichTextContent 中对应范围的行，触发重新切割
 * - 有 lineRange：替换对应范围的行，前后行保持不变
 * - 无 lineRange（不应出现，因为第一片段也有 lineRange）：替换全部行
 */
function onContentBlurStructured(content: string, lines: Array<{ content: string; pHeight: number }>) {
  const allRichText = [...(props.question.richText || [])]
  if (!allRichText[0]) return

  const fullLines = [...(allRichText[0].fullRichTextContent ?? allRichText[0].richTextContent ?? [])]

  let newFull: typeof fullLines
  if (props.lineRange) {
    const { startLine, endLine } = props.lineRange
    // 用新行替换对应范围，前后行保持不变
    newFull = [
      ...fullLines.slice(0, startLine),
      ...lines,
      ...fullLines.slice(endLine + 1),
    ]
  } else {
    // 无行范围（初始状态），直接替换全部
    newFull = lines
  }

  allRichText[0] = {
    ...allRichText[0],
    content: props.lineRange ? allRichText[0].content : content,
    richTextContent: props.lineRange ? allRichText[0].richTextContent : lines,
    fullRichTextContent: newFull,
  }

  cardStore.updateQuestion(props.question.id, { richText: allRichText } as any)
}

function handleEdit() {
  uiStore.openModal({ type: 'bfq', editId: props.question.id })
}

function handleDelete() {
  cardStore.deleteQuestion(props.question.id)
}
</script>

<style scoped>
.bfq-item {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  margin-bottom: 4px;
  position: relative;
  padding: 0;
}
.bfq-item:hover { border-color: #409eff; }
.bfq-item.selected { border-color: #409eff; }

.btnSetting {
  position: absolute;
  top: 4px;
  right: 8px;
  display: none;
  list-style: none;
  padding: 4px 8px;
  margin: 0;
  z-index: 10;
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.bfq-item:hover .btnSetting { display: block; }
.btnSetting li { display: flex; gap: 4px; }

.question-title-richEditor { border-bottom: 1px solid #e4e7ed; }
.question-content-richEditor { padding: 0; }

.bfq-info {
  font-size: 11px;
  color: #e6a23c;
  text-align: center;
  padding: 4px 8px;
  border-top: 1px solid #f0f0f0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

<style>
.question-content-richEditor a[style*="border-bottom"] {
  display: inline-block;
  text-decoration: none !important;
  color: inherit;
}
</style>
