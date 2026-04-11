<template>
  <div class="tinymce-wrap">
    <textarea :id="tinymceId" class="tinymce-textarea" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { nanoid } from '@/utils/nanoid'

const props = defineProps<{
  modelValue: string
  height?: number | string
  width?: number | string
  toolbar?: string[]
  maxHeight?: number   // 有此值时固定高度，不用 autoresize
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: string): void
  (e: 'blur', v: string): void
  (e: 'focus'): void
}>()

const tinymceId = ref(`tinymce-${nanoid(8)}`)
const inputChange = ref(false)

const defaultToolbar = 'fontsize forecolor | bold italic underline | alignleft aligncenter alignright | subscript superscript | kityformula-editor | undo redo removeformat'

onMounted(() => { initTinymce() })
onBeforeUnmount(() => { destroyTinymce() })

watch(() => props.modelValue, (v) => {
  if (!inputChange.value) {
    const editor = (window as any).tinymce?.get(tinymceId.value)
    if (editor && v !== editor.getContent()) editor.setContent(v || '')
  }
})

function getToolbarEl(editor: any): HTMLElement | null {
  return editor.getContainer()?.querySelector<HTMLElement>('.tox-editor-header') ?? null
}

function showToolbar(editor: any) {
  const header = getToolbarEl(editor)
  if (!header) return
  const editorContainer: HTMLElement = editor.getContainer()

  // 先显示获取真实高度
  header.style.display = 'block'
  const headerH = header.offsetHeight || 38

  // 用 fixed 定位到编辑区正上方，完全不占 DOM 空间
  const rect = editorContainer.getBoundingClientRect()
  header.style.position = 'fixed'
  header.style.top = `${rect.top - headerH - 2}px`
  header.style.left = `${rect.left}px`
  header.style.width = `${rect.width}px`
  header.style.zIndex = '9999'
  header.style.background = 'white'
  header.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)'
  header.style.borderRadius = '4px'
  header.style.border = '1px solid #e4e7ed'

  // 记录 editor，滚动时更新位置
  editorContainer.dataset.tinymceId = tinymceId.value
}

function updateToolbarPos(editor: any) {
  const header = getToolbarEl(editor)
  if (!header || header.style.display === 'none') return
  const editorContainer: HTMLElement = editor.getContainer()
  const rect = editorContainer.getBoundingClientRect()
  const headerH = header.offsetHeight || 38
  header.style.top = `${rect.top - headerH - 2}px`
  header.style.left = `${rect.left}px`
  header.style.width = `${rect.width}px`
}

function hideToolbar(editor: any) {
  const header = getToolbarEl(editor)
  const editorContainer: HTMLElement = editor.getContainer()
  if (header) {
    header.style.display = 'none'
    header.style.position = ''
    header.style.top = ''
    header.style.left = ''
    header.style.width = ''
  }
  editorContainer.style.overflow = ''
  editorContainer.style.position = ''
}

function initTinymce() {
  const tinymce = (window as any).tinymce
  if (!tinymce) { console.warn('TinyMCE 未加载'); return }

  tinymce.init({
    selector: `#${tinymceId.value}`,
    skin: 'oxide',
    content_css: 'default',
    base_url: '/tinymce',
    language: 'zh_CN',
    language_url: '/tinymce/langs/zh_CN.js',
    // 最小高度，内容自动撑高
    min_height: props.height ?? 36,
    width: '100%',
    menubar: false,
    statusbar: true,
    branding: false,
    toolbar: props.toolbar?.join(' ') || defaultToolbar,
    toolbar_mode: 'sliding',
    plugins: 'lists link kityformula-editor autoresize',
    autoresize_bottom_margin: 0,
    resize: true,
    convert_urls: false,
    content_style: `
      body {
        font-family: 'Microsoft YaHei', sans-serif;
        font-size: 13px;
        margin: 2px 6px;
        line-height: 1.5;
        color: #303133;
      }
      p { margin: 0; }
      /* 填空题行布局 */
      p.bfq-row { display: flex; align-items: center; margin-bottom: 8px; gap: 0; }
      span.bfq-cell { flex: 1; display: inline-flex; align-items: center; gap: 4px; padding-right: 16px; min-width: 0; }
      span.bfq-num { font-size: 13px; white-space: nowrap; flex-shrink: 0; min-width: 18px; }
      span.bfq-blank { flex: 1; display: inline-block; border-bottom: 1px solid #333; min-width: 40px; height: 16px; vertical-align: middle; }
    `,
    setup: (editor: any) => {
      editor.on('init', () => {
        hideToolbar(editor)
      })
    },
    init_instance_callback: (editor: any) => {
      editor.setContent(props.modelValue || '')

      editor.on('focus', () => {
        inputChange.value = true
        showToolbar(editor)
        // 滚动时更新工具栏位置
        window.addEventListener('scroll', () => updateToolbarPos(editor), true)
        emit('focus')
      })

      editor.on('blur', () => {
        setTimeout(() => {
          if (!editor.hasFocus()) {
            inputChange.value = false
            hideToolbar(editor)
            window.removeEventListener('scroll', () => updateToolbarPos(editor), true)
            emit('blur', editor.getContent())
          }
        }, 150)
      })

      editor.on('NodeChange Change KeyUp SetContent', () => {
        emit('update:modelValue', editor.getContent())
      })
    },
  })
}

function destroyTinymce() {
  const editor = (window as any).tinymce?.get(tinymceId.value)
  if (editor) editor.destroy()
}

defineExpose({
  setContent: (v: string) => { (window as any).tinymce?.get(tinymceId.value)?.setContent(v) },
  getContent: () => (window as any).tinymce?.get(tinymceId.value)?.getContent() ?? '',
})
</script>

<style scoped>
.tinymce-wrap { width: 100%; position: relative; overflow: visible; }
.tinymce-textarea { visibility: hidden; height: 0; width: 0; }
</style>

<style>
.tox-tinymce { width: 100% !important; }
/* 工具栏按钮紧凑 */
.tox .tox-tbtn { min-width: 26px !important; height: 26px !important; }
.tox .tox-toolbar__group { padding: 0 2px !important; }
.tox .tox-tbtn--select { min-width: 56px !important; }
/* statusbar 只保留拖拉手柄 */
.tox .tox-statusbar__text-container { display: none !important; }
.tox .tox-statusbar { border-top: none !important; min-height: 8px !important; padding: 0 !important; }
</style>
