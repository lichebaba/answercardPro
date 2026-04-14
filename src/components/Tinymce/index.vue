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
  maxHeight?: number
  fixedHeight?: boolean  // 固定高度，禁用 autoresize，避免撑大页面
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: string): void
  (e: 'blur', v: string): void
  (e: 'blur:structured', content: string, lines: Array<{ content: string; pHeight: number }>): void
  (e: 'focus'): void
  (e: 'height:measured', heightMm: number): void
}>()

const tinymceId = ref(`tinymce-${nanoid(8)}`)
const inputChange = ref(false)

const defaultToolbar = 'fontsize forecolor | bold italic underline | alignleft aligncenter alignright | subscript superscript | kityformula-editor | solid dotted toggle_line | ptag | undo redo removeformat'

onMounted(() => { initTinymce() })
onBeforeUnmount(() => { destroyTinymce() })

watch(() => props.modelValue, (v) => {
  if (!inputChange.value) {
    const editor = (window as any).tinymce?.get(tinymceId.value)
    if (editor && v !== editor.getContent()) editor.setContent(v || '')
  }
})

/**
 * 提取编辑器内容的行结构
 * 对齐原始工程 richTextContent[]：每行 { content, pHeight }
 * pHeight = offsetHeight / 96 * 25.4 (px → mm)
 */
function extractLines(editor: any): Array<{ content: string; pHeight: number }> {
  const body = editor.getBody()
  if (!body) return []
  const paras = body.querySelectorAll('p, div:not([class])')
  const PX_TO_MM = 25.4 / 96
  const LINE_H_MM = 9  // 默认行高 9mm，对齐 CardStyle.Line_Height
  const lines: Array<{ content: string; pHeight: number }> = []
  paras.forEach((p: HTMLElement) => {
    const h = p.offsetHeight
    const pHeight = h > 0 ? Math.round(h * PX_TO_MM * 10) / 10 : LINE_H_MM
    lines.push({ content: p.outerHTML, pHeight })
  })
  // 如果没有 p 标签，把整体内容作为一行
  if (!lines.length) {
    const h = body.scrollHeight
    const pHeight = h > 0 ? Math.round(h * PX_TO_MM * 10) / 10 : LINE_H_MM
    lines.push({ content: body.innerHTML, pHeight })
  }
  return lines
}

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
    // 最小高度，内容自动撑高；fixedHeight 时固定高度不用 autoresize
    min_height: props.height ?? 36,
    width: '100%',
    menubar: false,
    statusbar: true,
    branding: false,
    toolbar: props.toolbar?.join(' ') || defaultToolbar,
    toolbar_mode: 'sliding',
    // 始终用 autoresize，让内容自动撑高
    plugins: 'lists link kityformula-editor autoresize',
    autoresize_bottom_margin: 0,
    resize: !props.fixedHeight,  // fixedHeight 时不显示拖拉手柄
    convert_urls: false,
    content_style: `
      body {
        font-family: 'Microsoft YaHei', sans-serif;
        font-size: 13px;
        margin: 4px 8px;
        line-height: 1.6;
        color: #303133;
      }
      p { margin: 0 0 2px 0; }
      a { text-decoration: none; color: inherit; }
      /* 填空题横线 */
      a[style*="border-bottom"] { display: inline-block; vertical-align: bottom; }
      /* 填空题行 table 布局 */
      p[style*="display:table"] { width: 100%; }
      span[style*="display:table-cell"] { vertical-align: bottom; }
    `,
    setup: (editor: any) => {
      editor.on('init', () => {
        hideToolbar(editor)
      })

      // ── 插入实线（对齐原始工程 addSolid.js）──────────────
      editor.ui.registry.addButton('solid', {
        tooltip: '插入实线',
        icon: 'underline',
        onAction: () => {
          // 插入一段带 border-bottom 的 <a> 标签作为横线
          const line = `<a style="display:inline-block;min-width:80px;border-bottom:1px solid #333;text-decoration:none;">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</a>&nbsp;`
          editor.insertContent(line)
        },
      })

      // ── 插入虚线 ──────────────────────────────────────────
      editor.ui.registry.addButton('dotted', {
        tooltip: '插入虚线',
        icon: 'strike-through',
        onAction: () => {
          const line = `<a style="display:inline-block;min-width:80px;border-bottom:1px dashed #888;text-decoration:none;">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</a>&nbsp;`
          editor.insertContent(line)
        },
      })

      // ── 虚实线切换（对齐原始工程 changeSolid.js）─────────
      editor.ui.registry.addButton('toggle_line', {
        tooltip: '虚实线切换',
        text: '⇌',
        onAction: () => {
          // 找到编辑区内所有 <a> 横线，切换 border-style
          const body = editor.getBody()
          const links = body.querySelectorAll('a[style*="border-bottom"]')
          if (!links.length) return
          // 判断当前是否有虚线
          const hasDashed = Array.from(links).some(
            (a: any) => a.style.borderBottomStyle === 'dashed'
          )
          links.forEach((a: any) => {
            a.style.borderBottomStyle = hasDashed ? 'solid' : 'dashed'
            a.style.borderBottomColor = hasDashed ? '#333' : '#888'
          })
          editor.fire('Change')
        },
      })

      // ── [P] 插入段落标记 ──────────────────────────────────
      editor.ui.registry.addButton('ptag', {
        tooltip: '插入段落',
        text: '[P]',
        onAction: () => {
          editor.insertContent('<span style="font-size:13px;">[P]</span>')
        },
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
            const content = editor.getContent()
            const lines = extractLines(editor)
            emit('blur', content)
            emit('blur:structured', content, lines)
          }
        }, 150)
      })

      editor.on('NodeChange Change KeyUp SetContent', () => {
        emit('update:modelValue', editor.getContent())
      })

      // 内容变化后延迟测量实际高度，上报给父组件
      editor.on('NodeChange Change KeyUp', () => {
        setTimeout(() => {
          const body = editor.getBody()
          if (body) {
            const pxH = body.scrollHeight
            const mmH = Math.round(pxH * 25.4 / 96 * 10) / 10
            emit('height:measured', mmH)
          }
        }, 100)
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
