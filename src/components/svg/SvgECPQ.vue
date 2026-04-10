<!-- 英语作文横线 SVG 渲染 -->
<template>
  <svg
    class="svg-ecpq"
    :viewBox="`0 0 ${W(pageWidth)} ${W(totalH)}`"
    :width="W(pageWidth)" :height="W(totalH)"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect :x="W(0.15)" :y="W(0.15)"
      :width="W(pageWidth - 0.3)" :height="W(totalH - 0.3)"
      fill="none" :stroke="strokeColor" stroke-width="0.5"
    />
    <line
      v-for="r in rows" :key="r"
      :x1="W(2)" :y1="W(r * lineH)"
      :x2="W(pageWidth - 2)" :y2="W(r * lineH)"
      :stroke="strokeColor" stroke-width="0.3"
    />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  rows: number
  pageWidth: number
  isRedCard?: boolean
}>()

const strokeColor = computed(() => props.isRedCard ? '#FF0000' : '#000000')
const lineH = 8  // mm

const totalH = computed(() => props.rows * lineH + 4)

function W(mm: number): number {
  return Math.round(mm * 3.7795 * 10) / 10
}
</script>

<style scoped>
.svg-ecpq { display: block; }
</style>
