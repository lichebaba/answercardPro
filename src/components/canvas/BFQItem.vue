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

    <!-- 整体富文本内容区（所有小题在一个富文本里） -->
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

// 把所有小题合并成一个整体富文本内容
// 格式：每题一行，题号 + 下划线空格
const contentHtml = computed(() => {
  if (props.question.richText?.length && props.question.richText[0]?.content) {
    return props.question.richText[0].content
  }
  // 默认生成：每题一行，题号 + 空格线
  const lines = props.question.items.map(item => {
    const blanks = Array(item.vacate).fill('________________').join('　　')
    return `<p>${item.qNum}.　${blanks}</p>`
  })
  return lines.join('')
})

// 内容高度：按题目数量估算
const contentHeight = computed(() => {
  return Math.max(60, props.question.items.length * 28)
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

/* 底部信息 */
.bfq-info {
  font-size: 11px;
  color: #e6a23c;
  text-align: center;
  padding: 4px 0;
  border-top: 1px solid #f0f0f0;
}
</style>
