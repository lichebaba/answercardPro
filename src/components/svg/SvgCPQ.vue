<!-- 语文作文格子 SVG 渲染，对齐原始工程 Writingetting -->
<template>
  <svg
    class="svg-cpq"
    :viewBox="`0 0 ${W(totalW)} ${W(totalH)}`"
    :width="W(totalW)" :height="W(totalH)"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect :x="W(0.15)" :y="W(0.15)"
      :width="W(totalW - 0.3)" :height="W(totalH - 0.3)"
      fill="none" :stroke="strokeColor" stroke-width="0.5"
    />
    <!-- 格子 -->
    <g v-for="r in rows" :key="r">
      <g v-for="c in cols" :key="c">
        <rect
          :x="W((c - 1) * cellW)"
          :y="W((r - 1) * (cellH + gapH))"
          :width="W(cellW)"
          :height="W(cellH)"
          fill="none"
          :stroke="strokeColor"
          stroke-width="0.3"
        />
      </g>
    </g>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  rows: number
  cols: number
  isRedCard?: boolean
}>()

const strokeColor = computed(() => props.isRedCard ? '#FF0000' : '#000000')
const cellW = 8, cellH = 8, gapH = 1

const totalW = computed(() => props.cols * cellW)
const totalH = computed(() => props.rows * (cellH + gapH))

function W(mm: number): number {
  return Math.round(mm * 3.7795 * 10) / 10
}
</script>

<style scoped>
.svg-cpq { display: block; }
</style>
