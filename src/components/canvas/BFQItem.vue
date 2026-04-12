<template>
  <!--
    填空题编排区
    DOM 结构对齐原始工程：
    li.list-group-item
      ul.btnSetting (hover 操作区)
      div.question-title-richEditor (整体富文本标题)
      div.question-content-richEditor (整体富文本内容，包含所有小题)
  -->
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

    <!-- 整体富文本标题（题目名称+分数） -->
    <div class="question-title-richEditor">
      <RichTitleEditor
        :editor-id="`editor-bfq-title-${question.id}`"
        :model-value="question.title"
        @update:model-value="(v: string) => cardStore.updateQuestion(question.id, { title: v })"
      />
    </div>

    <!-- 整体富文本内容区（所有小题在一个富文本里，可自由编辑） -->
    <div class="question-content-richEditor">
      <RichTitleEditor
        :editor-id="`editor-bfq-content-${question.id}`"
        :model-value="contentHtml"
        :height="contentHeight"
        @update:model-value="onContentChange"
        @blur:structured="onContentBlurStructured"
      />
    </div>

    <!-- 底部信息标注 -->
    <div class="bfq-info">
      [第{{ qNumList }}题][总分:{{ question.totalScore }}分]
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUiStore } from '@/store/uiStore'
import { useCardStore } from '@/store/cardStore'
import RichTitleEditor from './RichTitleEditor.vue'
import type { BFQQuestion } from '@/types'

const props = defineProps<{
  question: BFQQuestion
  lineRange?: { start: number; end: number }  // 分页时只渲染部分行
}>()
const uiStore = useUiStore()
const cardStore = useCardStore()

const isSelected = computed(() => uiStore.selectedQuestionId === props.question.id)

// 题号列表
const qNumList = computed(() => {
  const nums = [...new Set(props.question.items.map(it => it.qNum))]
  return nums.join(',')
})

/**
 * 生成填空题内容 HTML
 * 对齐截图样式：题号靠左，横线等宽撑满列，行间距适中
 * 横线用 <a> 标签 + border-bottom（对齐原始工程 addSolid.js）
 */
function buildContentHtml(q: BFQQuestion): string {
  const perRow = q.blanksPerRow || 4

  // 展开所有空格
  const allBlanks: Array<{ qNum: number; blankIdx: number; score: number }> = []
  for (const item of q.items) {
    for (let b = 0; b < item.vacate; b++) {
      allBlanks.push({ qNum: item.qNum, blankIdx: b, score: item.score })
    }
  }

  // 每列宽度：平均分配，留出题号宽度和列间距
  // 用 table 布局让每列严格等宽
  const rows: string[] = []
  for (let i = 0; i < allBlanks.length; i += perRow) {
    const rowBlanks = allBlanks.slice(i, i + perRow)
    // 用 table 行，每列 td 等宽
    let tr = `<p style="display:table;width:100%;table-layout:fixed;margin:6px 0;">`
    for (const blank of rowBlanks) {
      const numStr = blank.blankIdx === 0
        ? `<span style="margin-right:4px;white-space:nowrap;">${blank.qNum}${q.showScore ? `(${blank.score}分)` : ''}</span>`
        : ''
      // 横线：<a> 标签，撑满剩余宽度
      tr += `<span style="display:table-cell;padding-right:16px;vertical-align:bottom;">`
      tr += numStr
      tr += `<a style="display:inline-block;width:calc(100% - ${blank.blankIdx === 0 ? '28px' : '0px'});border-bottom:1px solid #333;text-decoration:none;vertical-align:bottom;">&nbsp;</a>`
      tr += `</span>`
    }
    // 补齐空列（最后一行可能不满）
    for (let j = rowBlanks.length; j < perRow; j++) {
      tr += `<span style="display:table-cell;"></span>`
    }
    tr += `</p>`
    rows.push(tr)
  }

  return rows.join('')
}

const contentHtml = computed(() => {
  const saved = props.question.richText?.[0]?.content
  // 如果有行范围限制（分页第一片段），只渲染对应行
  if (props.lineRange && saved) {
    const lines = props.question.richText?.[0]?.richTextContent
    if (lines?.length) {
      return lines
        .slice(props.lineRange.start, props.lineRange.end + 1)
        .map(l => l.content)
        .join('')
    }
  }
  // 如果保存的内容包含横线结构，直接用；否则重新生成
  if (saved && saved.includes('border-bottom')) {
    return saved
  }
  return buildContentHtml(props.question)
})

// 内容高度：按行数估算，每行约 28px（行高 + 间距）
const contentHeight = computed(() => {
  const perRow = props.question.blanksPerRow || 4
  const totalBlanks = props.question.items.reduce((s, it) => s + it.vacate, 0)
  const rows = Math.ceil(totalBlanks / perRow)
  return rows * 28 + 8  // 每行28px + 8px底部间距
})

// 内容变化时保存到 richText[0]（只保存 HTML）
function onContentChange(v: string) {
  const richText = [{ key: '0', content: v, height: 0 }]
  cardStore.updateQuestion(props.question.id, { richText } as any)
}

// 失焦时保存结构化行数据（用于分页计算）
function onContentBlurStructured(content: string, lines: Array<{ content: string; pHeight: number }>) {
  const totalHeight = lines.reduce((s, l) => s + l.pHeight, 0) + 2  // +2 = paddingTop
  const richText = [{
    key: '0',
    content,
    height: totalHeight,
    richTextContent: lines,  // 行结构，供 calPages 逐行拆分
  }]
  cardStore.updateQuestion(props.question.id, { richText } as any)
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
  margin-bottom: 8px;
  position: relative;
  padding: 0;
}
.bfq-item:hover { border-color: #409eff; }
.bfq-item.selected { border-color: #409eff; }

/* hover 操作区：右上角浮出 */
.btnSetting {
  position: absolute;
  top: 4px;
  right: 8px;
  display: none;
  list-style: none;
  padding: 0;
  margin: 0;
  z-index: 10;
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 4px 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.bfq-item:hover .btnSetting { display: block; }
.btnSetting li { display: flex; gap: 4px; }

/* 标题区 */
.question-title-richEditor {
  border-bottom: 1px solid #e4e7ed;
}

/* 内容区 */
.question-content-richEditor {
  padding: 0;
}

/* 底部信息 - 超出用省略号 */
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

<!-- 全局：填空题 <a> 横线样式 -->
<style>
/* 填空题横线：<a> 标签 border-bottom 实现，对齐原始工程 */
.question-content-richEditor a[style*="border-bottom"] {
  display: inline-block;
  text-decoration: none !important;
  color: inherit;
}
</style>
