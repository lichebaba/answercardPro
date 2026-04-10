<template>
  <div class="preview-question">
    <!-- 客观题：SVG 精确渲染，支持分页 -->
    <template v-if="question.type === 'OTQ'">
      <div
        v-for="(page, pi) in otqPages"
        :key="pi"
        class="otq-page-block"
        :class="{ 'page-break': pi > 0 }"
      >
        <SvgOTQ
          :layout="page"
          :page-width="contentWidth"
          :title-h="pi === 0 ? titleH : 0"
          :title-html="pi === 0 ? question.title : ''"
          :is-red-card="isRedCard"
        />
      </div>
    </template>

    <!-- 填空题 -->
    <template v-else-if="question.type === 'BFQ'">
      <div class="q-title" v-if="question.title" v-html="question.title"></div>
      <div class="bfq-items">
        <div class="bfq-item" v-for="item in (question as BFQQuestion).items" :key="item.qNum">
          <span class="q-num">{{ item.qNum }}.</span>
          <span class="blank-line" v-for="v in item.vacate" :key="v"></span>
        </div>
      </div>
    </template>

    <!-- 解答题：SVG 渲染 -->
    <template v-else-if="question.type === 'SAQ'">
      <div class="q-title" v-if="question.title" v-html="question.title"></div>
      <SvgSAQ
        :items="(question as SAQQuestion).items"
        :page-width="contentWidth"
        :is-red-card="isRedCard"
      />
    </template>

    <!-- 语文作文：SVG 格子 -->
    <template v-else-if="question.type === 'CPQ'">
      <div class="q-title" v-if="question.title" v-html="question.title"></div>
      <SvgCPQ
        :rows="(question as CPQQuestion).rows"
        :cols="(question as CPQQuestion).cols"
        :is-red-card="isRedCard"
      />
    </template>

    <!-- 英语作文：SVG 横线 -->
    <template v-else-if="question.type === 'ECPQ'">
      <div class="q-title" v-if="question.title" v-html="question.title"></div>
      <SvgECPQ
        :rows="(question as ECPQQuestion).rows"
        :page-width="contentWidth"
        :is-red-card="isRedCard"
      />
    </template>

    <!-- 非作答区 -->
    <template v-else-if="question.type === 'AUA'">
      <div class="aua-area" :style="{ height: `${(question as AUAQuestion).areaHeight}mm` }"></div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useCardStore } from '@/store/cardStore'
import { calcOTQLayout } from '@/utils/otqLayout'
import { A4 } from '@/utils/svgConstants'
import SvgOTQ from '@/components/svg/SvgOTQ.vue'
import SvgSAQ from '@/components/svg/SvgSAQ.vue'
import SvgCPQ from '@/components/svg/SvgCPQ.vue'
import SvgECPQ from '@/components/svg/SvgECPQ.vue'
import type { Question, OTQQuestion, BFQQuestion, SAQQuestion, CPQQuestion, ECPQQuestion, AUAQuestion } from '@/types'

const props = defineProps<{ question: Question }>()
const cardStore = useCardStore()

const isRedCard = computed(() => cardStore.pageConfig.isRedCard === 1)

// 可用内容宽度 mm（A4 减去左右边距）
const contentWidth = computed(() => {
  const { pageSize, blockCount, marginLeft, marginRight } = cardStore.pageConfig
  if (pageSize === 'A4') return A4.width - marginLeft - marginRight
  return cardStore.pageConfig.pageWidth
})

// 页面可用高度 mm
const pageHeight = computed(() => cardStore.pageConfig.pageHeight - 20 - 25)

// 标题高度估算（富文本，按行高估算）
const titleH = computed(() => {
  if (!props.question.title) return 0
  const lineCount = Math.ceil(props.question.title.replace(/<[^>]+>/g, '').length / 40) + 1
  return lineCount * 6
})

// 客观题分页布局
const otqPages = computed(() => {
  if (props.question.type !== 'OTQ') return []
  const q = props.question as OTQQuestion
  return calcOTQLayout(
    q.items,
    q.groupSize,
    contentWidth.value,
    pageHeight.value,
    titleH.value,
  )
})
</script>

<style scoped>
.preview-question { margin-bottom: 8px; }
.q-title { font-size: 12px; margin-bottom: 4px; }
.q-num { font-weight: 600; margin-right: 2px; font-size: 12px; }

/* 客观题分页块 */
.otq-page-block { margin-bottom: 4px; }
.page-break { page-break-before: always; }

/* 填空题 */
.bfq-items { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 12px; }
.bfq-item { display: flex; align-items: center; gap: 3px; }
.blank-line { display: inline-block; width: 50px; border-bottom: 1px solid #333; }

/* 非作答区 */
.aua-area {
  background: repeating-linear-gradient(45deg, #f5f5f5, #f5f5f5 4px, #fff 4px, #fff 8px);
  border: 1px dashed #ccc;
}
</style>
