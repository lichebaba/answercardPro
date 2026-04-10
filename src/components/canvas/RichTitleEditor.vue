<template>
  <div class="rich-title-editor" :class="{ focused: isFocused }" @click.stop>
    <div :id="editorId"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import Quill from 'quill'
import 'quill/dist/quill.bubble.css'

const props = defineProps<{ modelValue: string; editorId: string }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()

const isFocused = ref(false)
let quill: Quill | null = null

onMounted(() => {
  quill = new Quill(`#${props.editorId}`, {
    theme: 'bubble',
    placeholder: '点击输入题目标题...',
    modules: {
      toolbar: [
        [{ size: ['small', false, 'large', 'huge'] }],
        ['bold', 'italic', 'underline'],
        [{ script: 'sub' }, { script: 'super' }],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ align: [] }],
        ['clean'],
      ],
      history: { delay: 500, maxStack: 100 },
    },
  })

  if (props.modelValue) {
    quill.clipboard.dangerouslyPasteHTML(props.modelValue)
  }

  quill.on('selection-change', (range) => {
    isFocused.value = !!range
    if (!range) emit('update:modelValue', quill!.root.innerHTML)
  })

  quill.on('text-change', () => {
    emit('update:modelValue', quill!.root.innerHTML)
  })
})

onBeforeUnmount(() => { quill = null })

watch(() => props.modelValue, (v) => {
  if (quill && !isFocused.value && v !== quill.root.innerHTML) {
    quill.clipboard.dangerouslyPasteHTML(v || '')
  }
})
</script>

<style scoped>
.rich-title-editor {
  border: 1px solid transparent;
  border-radius: 2px;
  margin-bottom: 4px;
  transition: border-color 0.2s;
  position: relative;
}
.rich-title-editor.focused {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.12);
}
.rich-title-editor :deep(.ql-container) {
  border: none;
  font-size: 13px;
}
.rich-title-editor :deep(.ql-editor) {
  padding: 4px 8px;
  min-height: 28px;
  line-height: 1.6;
}
.rich-title-editor :deep(.ql-editor p) { margin: 0; }
.rich-title-editor :deep(.ql-bubble .ql-tooltip) { z-index: 9999; }
</style>
