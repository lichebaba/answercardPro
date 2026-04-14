<template>
  <div class="canvas-wrapper" @click="uiStore.selectQuestion(null)">

    <!-- 空状态：只显示一页带页眉 -->
    <template v-if="cardStore.questions.length === 0">
      <PageView footer-text="第 1-1 页" :is-first="true"
        :is-secret="cardStore.pageConfig.isSecret === 1"
        :is-red-card="cardStore.pageConfig.isRedCard === 1"
      >
        <template #header><CardHeader /></template>
        <div class="empty-hint">点击右侧"添加题目"开始设计答题卡</div>
      </PageView>
    </template>

    <!-- 多页渲染 -->
    <template v-else>
      <PageView
        v-for="page in pages"
        :key="page.pageKey"
        :footer-text="page.footerText"
        :is-first="page.isFirst"
        :is-secret="cardStore.pageConfig.isSecret === 1"
        :is-red-card="cardStore.pageConfig.isRedCard === 1"
        class="page-gap"
      >
        <!-- 首页显示页眉 -->
        <template v-if="page.isFirst" #header>
          <CardHeader />
        </template>

        <!-- 该页的题目片段 -->
        <ul class="list-group">
          <template v-for="slot in page.questionSlots" :key="`${slot.questionId}-${slot.segIndex}`">
            <!-- 客观题 -->
            <template v-if="slot.type === 'OTQ' && slot.otqPage">
              <li class="list-group-item">
                <QuestionItem
                  v-if="slot.isFirst"
                  :question="getQuestion(slot.questionId)!"
                  :otq-page-override="slot.otqPage"
                />
                <SvgOTQ
                  v-else
                  :layout="slot.otqPage"
                  :page-width="svgWidth"
                  :show-frame="false"
                />
              </li>
            </template>
            <!-- 其他题型 -->
            <template v-else-if="slot.isFirst && slot.type !== 'OTQ'">
              <li class="list-group-item">
                <QuestionItem
                  :question="getQuestion(slot.questionId)!"
                  :slot-info="slot"
                />
              </li>
            </template>            <!-- BFQ 续页片段：直接从 fullRichTextContent 按行范围切片渲染，无需写回 store -->
            <template v-else-if="!slot.isFirst && slot.type === 'BFQ' && slot.bfqRichTextIndex !== undefined">
              <li class="list-group-item">
                <BFQPageSlice
                  :question="getQuestion(slot.questionId) as any"
                  :rich-text-index="slot.bfqRichTextIndex"
                  :line-range="slot.bfqLineRange"
                />
              </li>
            </template>
          </template>
        </ul>
      </PageView>
    </template>

  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useCardStore } from '@/store/cardStore'
import { useUiStore } from '@/store/uiStore'
import { calPages } from '@/utils/calPages'
import PageView from './PageView.vue'
import CardHeader from './CardHeader.vue'
import QuestionItem from './QuestionItem.vue'
import SvgOTQ from '@/components/svg/SvgOTQ.vue'
import BFQPageSlice from './BFQPageSlice.vue'
import type { Question } from '@/types'

const cardStore = useCardStore()
const uiStore = useUiStore()

const svgWidth = computed(() => {
  const { pageWidth, marginLeft, marginRight } = cardStore.pageConfig
  return pageWidth > 0 ? pageWidth : (210 - marginLeft - marginRight)
})

// 全局排版：返回 { pages, bfqUpdates }
const layoutResult = computed(() => {
  const { pageWidth, pageHeight, blockCount, marginLeft, marginRight } = cardStore.pageConfig
  const w = pageWidth > 0 ? pageWidth : (210 - marginLeft - marginRight)
  const h = pageHeight > 0 ? pageHeight : 297
  return calPages(cardStore.questions, w, h, blockCount || 1, {
    verticalOTQ: cardStore.pageConfig.arrayType_OTQ === 1,
  })
})

const pages = computed(() => layoutResult.value.pages)

function getQuestion(id: string): Question | undefined {
  return cardStore.questions.find(q => q.id === id)
}
</script>

<style scoped>
.canvas-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 16px;
  gap: 24px;
  min-height: 100%;
}

/* 对齐原始工程 list-group 样式 */
.list-group {
  list-style: none;
  padding: 0;
  margin: 0;
}
.list-group-item {
  padding: 0;
  margin-bottom: 4px;
  border: none;
  background: transparent;
}

.empty-hint {
  text-align: center;
  color: #c0c4cc;
  padding: 60px 0;
  font-size: 14px;
}
</style>
