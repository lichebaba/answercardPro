<!--
  填空题续页片段：只渲染 richTextContent 中指定行范围的内容
  对齐原始工程：跨页时后续片段不显示标题，只显示内容行
-->
<template>
  <div class="bfq-slice" v-html="sliceHtml"></div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { BFQQuestion } from '@/types'

const props = defineProps<{
  question: BFQQuestion
  lineRange: { start: number; end: number }
}>()

const sliceHtml = computed(() => {
  const lines = props.question.richText?.[0]?.richTextContent
  if (!lines?.length) return ''
  return lines
    .slice(props.lineRange.start, props.lineRange.end + 1)
    .map(l => l.content)
    .join('')
})
</script>

<style scoped>
.bfq-slice {
  padding: 4px 8px;
  font-family: 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  line-height: 1.6;
}
.bfq-slice :deep(p) { margin: 0 0 2px 0; }
.bfq-slice :deep(a) { text-decoration: none; color: inherit; }
.bfq-slice :deep(a[style*="border-bottom"]) { display: inline-block; vertical-align: bottom; }
</style>
