<template>
  <div class="rich-title-editor" :class="{ focused: isFocused }">
    <Tinymce
      :model-value="modelValue"
      :height="height || 32"
      :max-height="maxHeight"
      :fixed-height="fixedHeight"
      width="100%"
      @update:model-value="(v) => emit('update:modelValue', v)"
      @blur:structured="(c, l) => emit('blur:structured', c, l)"
      @height:measured="(h) => emit('height:measured', h)"
      @focus="isFocused = true"
      @blur="isFocused = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Tinymce from '@/components/Tinymce/index.vue'

defineProps<{
  modelValue: string
  editorId?: string
  height?: number
  maxHeight?: number
  fixedHeight?: boolean  // 固定高度，禁用 autoresize
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: string): void
  (e: 'blur:structured', content: string, lines: Array<{ content: string; pHeight: number }>): void
  (e: 'height:measured', heightMm: number): void
}>()

const isFocused = ref(false)
</script>

<style scoped>
.rich-title-editor {
  border: none;
  border-bottom: 1px solid #e4e7ed;
  margin-bottom: 0;
  transition: border-color 0.2s;
  cursor: text;
  width: 100%;
  box-sizing: border-box;
  position: relative;
  overflow: visible;
}
.rich-title-editor.focused {
  border-bottom-color: #409eff;
}
/* inline 编辑区撑满容器 */
.rich-title-editor :deep(.tinymce-container),
.rich-title-editor :deep(.tinymce-inline-body) {
  width: 100% !important;
  box-sizing: border-box;
}
</style>
