<!-- 解答题 SVG 渲染 -->
<template>
  <svg
    class="svg-saq"
    :viewBox="`0 0 ${W(pageWidth)} ${W(totalH)}`"
    :width="W(pageWidth)" :height="W(totalH)"
    xmlns="http://www.w3.org/2000/svg"
  >
    <!-- 外框 -->
    <rect :x="W(0.15)" :y="W(0.15)"
      :width="W(pageWidth - 0.3)" :height="W(totalH - 0.3)"
      fill="none" :stroke="strokeColor" stroke-width="0.5"
    />

    <!-- 每道小题 -->
    <g v-for="(item, idx) in items" :key="item.qNum" :transform="`translate(0, ${W(offsets[idx])})`">
      <!-- 题号标题行 -->
      <foreignObject :x="W(2)" :y="W(0)" :width="W(pageWidth - 4)" :height="W(lineH)">
        <div xmlns="http://www.w3.org/1999/xhtml" class="saq-item-title">
          {{ item.qNum }}. （{{ item.score }}分）
        </div>
      </foreignObject>
      <!-- 答题横线 -->
      <line
        v-for="l in item.lines" :key="l"
        :x1="W(2)" :y1="W(lineH + (l - 1) * item.lineHeight + item.lineHeight)"
        :x2="W(pageWidth - 2)" :y2="W(lineH + (l - 1) * item.lineHeight + item.lineHeight)"
        :stroke="strokeColor" stroke-width="0.4"
      />
    </g>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { SAQItem } from '@/types'

const props = defineProps<{
  items: SAQItem[]
  pageWidth: number
  isRedCard?: boolean
}>()

const strokeColor = computed(() => props.isRedCard ? '#FF0000' : '#000000')
const lineH = 6  // 题号行高 mm

const offsets = computed(() => {
  let y = 0
  return props.items.map(item => {
    const start = y
    y += lineH + item.lines * item.lineHeight + 4
    return start
  })
})

const totalH = computed(() => {
  return props.items.reduce((s, it) => s + lineH + it.lines * it.lineHeight + 4, 0)
})

function W(mm: number): number {
  return Math.round(mm * 3.7795 * 10) / 10
}
</script>

<style scoped>
.svg-saq { display: block; }
.svg-saq :deep(.saq-item-title) {
  font-size: 12px;
  font-family: 'Microsoft YaHei', sans-serif;
  line-height: 1.5;
  padding: 1px 0;
}
</style>
