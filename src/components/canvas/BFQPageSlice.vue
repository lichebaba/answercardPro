<template>
  <BFQItem
    :question="question"
    :rich-text-index="richTextIndex"
    :line-range="lineRange"
    :is-first="false"
  />
</template>

<script setup lang="ts">
import BFQItem from './BFQItem.vue'
import type { BFQQuestion } from '@/types'

defineProps<{
  question: BFQQuestion
  richTextIndex: number
  lineRange?: { startLine: number; endLine: number }
}>()
</script>
