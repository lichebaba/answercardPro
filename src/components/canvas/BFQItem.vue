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

const props = defineProps<{ question: BFQQuestion }>()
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
 * 对齐原始工程 addSolid.js：横线用 <a> 标签 + 下划线样式
 * 按 blanksPerRow 分行，每行 N 个"题号 + 横线"
 */
function buildContentHtml(q: BFQQuestion): string {
  const perRow = q.blanksPerRow || 4
  // 展开所有空格
  const allBlanks: Array<{ qNum: number; blankIdx: number }> = []
  for (const item of q.items) {
    for (let b = 0; b < item.vacate; b++) {
      allBlanks.push({ qNum: item.qNum, blankIdx: b })
    }
  }

  // 横线：对齐原始工程 addSolid.js 的 <a> 标签实现
  // 用 &nbsp; 填充宽度，border-bottom 显示横线
  const solidLine = `<a style="display:inline-block;min-width:120px;border-bottom:1px solid #333;text-decoration:none;">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</a>`

  const rows: string[] = []
  for (let i = 0; i < allBlanks.length; i += perRow) {
    const rowItems = allBlanks.slice(i, i + perRow)
    const cells = rowItems.map(b => {
      const numStr = b.blankIdx === 0 ? `${b.qNum}.` : ''
      return `<span style="display:inline-flex;flex:1;align-items:center;gap:4px;padding-right:8px;">${numStr}${solidLine}</span>`
    })
    rows.push(`<p style="display:flex;margin:4px 0;">${cells.join('')}</p>`)
  }
  return rows.join('')
}

const contentHtml = computed(() => {
  const saved = props.question.richText?.[0]?.content
  // 如果保存的内容包含 bfq-blank 结构，直接用；否则重新生成
  if (saved && saved.includes('bfq-blank')) {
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

// 内容变化时保存到 richText[0]
function onContentChange(v: string) {
  const richText = [{ key: '0', content: v, height: 0 }]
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

<!-- 全局：填空题内容区的行/格样式（在 TinyMCE iframe 内也生效需通过 content_style） -->
<style>
/* 填空题行：flex 布局等宽分列 */
.bfq-row {
  display: flex !important;
  align-items: baseline;
  margin: 0 0 8px 0 !important;
  padding: 0 !important;
}
.bfq-cell {
  flex: 1;
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  min-width: 0;
}
.bfq-num {
  font-size: 13px;
  color: #303133;
  white-space: nowrap;
  flex-shrink: 0;
  min-width: 18px;
}
.bfq-blank {
  flex: 1;
  display: inline-block;
  border-bottom: 1px solid #333;
  min-width: 60px;
  height: 1px;
  margin-bottom: 3px;
}
</style>
