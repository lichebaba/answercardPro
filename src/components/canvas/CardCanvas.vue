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
        <template v-for="slot in page.questionSlots" :key="`${slot.questionId}-${slot.segIndex}`">
          <!-- 客观题：直接渲染对应分页的 SVG -->
          <template v-if="slot.type === 'OTQ' && slot.otqPage">
            <div class="q-slot">
              <!-- 仅第一片段显示富文本标题和控制区 -->
              <QuestionItem
                v-if="slot.isFirst"
                :question="getQuestion(slot.questionId)!"
                :show-title-only="false"
                :otq-page-override="slot.otqPage"
              />
              <!-- 续页片段：只渲染 SVG，不显示标题和控制区 -->
              <SvgOTQ
                v-else
                :layout="slot.otqPage"
                :page-width="svgWidth"
                :show-frame="false"
              />
            </div>
          </template>

          <!-- 其他题型：整题渲染 -->
          <template v-else-if="slot.isFirst && slot.type !== 'OTQ'">
            <div class="q-slot">
              <QuestionItem :question="getQuestion(slot.questionId)!" />
            </div>
          </template>
        </template>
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
import type { Question } from '@/types'

const cardStore = useCardStore()
const uiStore = useUiStore()

// 单栏可用宽度 mm
const svgWidth = computed(() => {
  const { pageWidth, marginLeft, marginRight } = cardStore.pageConfig
  return pageWidth > 0 ? pageWidth : (210 - marginLeft - marginRight)
})

// 全局排版：计算所有页面
const pages = computed(() => {
  const { pageWidth, pageHeight, blockCount, marginLeft, marginRight } = cardStore.pageConfig
  const w = pageWidth > 0 ? pageWidth : (210 - marginLeft - marginRight)
  const h = pageHeight > 0 ? pageHeight : 297
  return calPages(cardStore.questions, w, h, blockCount || 1, {
    verticalOTQ: cardStore.pageConfig.arrayType_OTQ === 1,
  })
})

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
  gap: 24px;   /* 页面之间的间距，模拟纸张边界 */
  min-height: 100%;
}

.page-gap { /* 已由 gap 控制，保留类名备用 */ }

.q-slot { margin-bottom: 4px; }

.empty-hint {
  text-align: center;
  color: #c0c4cc;
  padding: 60px 0;
  font-size: 14px;
}
</style>
