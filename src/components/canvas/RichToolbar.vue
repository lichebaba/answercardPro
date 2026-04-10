<template>
  <div v-show="activeQuill" class="rich-toolbar">
    <!-- 第一行：字号、撤销重做、格式按钮 -->
    <div class="toolbar-row">
      <!-- 字号 -->
      <span class="tb-group">
        <select class="tb-select" @change="onSize" :value="currentSize">
          <option v-for="s in SIZES" :key="s.v" :value="s.v">{{ s.label }}</option>
        </select>
      </span>

      <!-- 撤销/重做 -->
      <span class="tb-group">
        <button class="tb-btn" title="撤销" @mousedown.prevent="cmd('undo')">
          <svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5">
            <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-8.51"/>
          </svg>
        </button>
        <button class="tb-btn" title="重做" @mousedown.prevent="cmd('redo')">
          <svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5">
            <polyline points="17 4 17 10 11 10"/><path d="M14.49 15a9 9 0 1 1-.49-8.51"/>
          </svg>
        </button>
      </span>

      <!-- 加粗/斜体/下划线 -->
      <span class="tb-group">
        <button class="tb-btn" :class="{ active: formats.bold }" title="加粗" @mousedown.prevent="toggle('bold')"><b>B</b></button>
        <button class="tb-btn" :class="{ active: formats.italic }" title="斜体" @mousedown.prevent="toggle('italic')"><i>I</i></button>
        <button class="tb-btn" :class="{ active: formats.underline }" title="下划线" @mousedown.prevent="toggle('underline')"><u>U</u></button>
      </span>

      <!-- 列表 -->
      <span class="tb-group">
        <button class="tb-btn" :class="{ active: formats.list === 'ordered' }" title="有序列表" @mousedown.prevent="toggleList('ordered')">
          <svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5">
            <line x1="7" y1="5" x2="15" y2="5"/><line x1="7" y1="9" x2="15" y2="9"/><line x1="7" y1="13" x2="15" y2="13"/>
            <text x="2" y="6" font-size="4" fill="currentColor" stroke="none">1</text>
            <text x="2" y="10" font-size="4" fill="currentColor" stroke="none">2</text>
            <text x="2" y="14" font-size="4" fill="currentColor" stroke="none">3</text>
          </svg>
        </button>
        <button class="tb-btn" :class="{ active: formats.list === 'bullet' }" title="无序列表" @mousedown.prevent="toggleList('bullet')">
          <svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5">
            <line x1="7" y1="5" x2="15" y2="5"/><line x1="7" y1="9" x2="15" y2="9"/><line x1="7" y1="13" x2="15" y2="13"/>
            <circle cx="3" cy="5" r="1" fill="currentColor" stroke="none"/>
            <circle cx="3" cy="9" r="1" fill="currentColor" stroke="none"/>
            <circle cx="3" cy="13" r="1" fill="currentColor" stroke="none"/>
          </svg>
        </button>
      </span>

      <!-- 上下标 -->
      <span class="tb-group">
        <button class="tb-btn" :class="{ active: formats.script === 'sub' }" title="下标" @mousedown.prevent="toggleScript('sub')">X<sub>2</sub></button>
        <button class="tb-btn" :class="{ active: formats.script === 'super' }" title="上标" @mousedown.prevent="toggleScript('super')">X<sup>2</sup></button>
      </span>

      <!-- 对齐 -->
      <span class="tb-group">
        <button v-for="a in ALIGNS" :key="a.v" class="tb-btn" :class="{ active: (formats.align || '') === a.v }" :title="a.title" @mousedown.prevent="setAlign(a.v)">
          <svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3">
            <line v-for="l in a.lines" :key="l.y" :x1="l.x1" :y1="l.y" :x2="l.x2" :y2="l.y"/>
          </svg>
        </button>
      </span>

      <!-- 特殊符号 -->
      <span class="tb-group">
        <button v-for="sym in SYMBOLS" :key="sym" class="tb-btn sym" :title="`插入${sym}`" @mousedown.prevent="insertText(sym)">{{ sym }}</button>
      </span>

      <!-- 清除格式 -->
      <span class="tb-group">
        <button class="tb-btn" title="清除格式" @mousedown.prevent="cmd('removeFormat')">
          <svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5">
            <line x1="5" y1="3" x2="13" y2="3"/><line x1="8" y1="3" x2="8" y2="13"/>
            <line x1="3" y1="15" x2="15" y2="15" stroke-dasharray="2"/>
          </svg>
        </button>
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, ref, watch } from 'vue'
import type { Ref } from 'vue'
import type Quill from 'quill'

const activeQuill = inject<Ref<Quill | null>>('activeQuill')

const SIZES = [
  { v: '10px', label: '10px' }, { v: '12px', label: '12px' },
  { v: 'false', label: '14px' }, { v: '16px', label: '16px' },
  { v: '18px', label: '18px' }, { v: '20px', label: '20px' },
  { v: '24px', label: '24px' },
]

const SYMBOLS = ['Ω', 'Σ', 'π', '≥', '≤', '≠', '±', '×', '÷']

const ALIGNS = [
  { v: '', title: '左对齐', lines: [{ x1: 1, x2: 13, y: 3 }, { x1: 1, x2: 10, y: 7 }, { x1: 1, x2: 13, y: 11 }] },
  { v: 'center', title: '居中', lines: [{ x1: 1, x2: 13, y: 3 }, { x1: 3, x2: 11, y: 7 }, { x1: 1, x2: 13, y: 11 }] },
  { v: 'right', title: '右对齐', lines: [{ x1: 1, x2: 13, y: 3 }, { x1: 4, x2: 13, y: 7 }, { x1: 1, x2: 13, y: 11 }] },
  { v: 'justify', title: '两端对齐', lines: [{ x1: 1, x2: 13, y: 3 }, { x1: 1, x2: 13, y: 7 }, { x1: 1, x2: 13, y: 11 }] },
]

const formats = ref<Record<string, any>>({})
const currentSize = ref<string>('false')

// 监听激活的 Quill 实例，同步格式状态到工具栏按钮
watch(() => activeQuill?.value, (q) => {
  formats.value = {}
  currentSize.value = 'false'
  if (!q) return
  const updateFormats = () => {
    const range = q.getSelection()
    if (range) {
      const f = q.getFormat(range)
      formats.value = f
      currentSize.value = f.size ? String(f.size) : 'false'
    }
  }
  q.on('selection-change', updateFormats)
  q.on('text-change', updateFormats)
})

function getQ(): Quill | null { return activeQuill?.value ?? null }

function toggle(fmt: string) {
  const q = getQ(); if (!q) return
  q.format(fmt, !q.getFormat()[fmt])
}
function toggleList(type: string) {
  const q = getQ(); if (!q) return
  const cur = q.getFormat()
  q.format('list', cur.list === type ? false : type)
}
function toggleScript(type: string) {
  const q = getQ(); if (!q) return
  const cur = q.getFormat()
  q.format('script', cur.script === type ? false : type)
}
function setAlign(val: string) {
  const q = getQ(); if (!q) return
  q.format('align', val || false)
}
function onSize(e: Event) {
  const q = getQ(); if (!q) return
  const val = (e.target as HTMLSelectElement).value
  q.format('size', val === 'false' ? false : val)
}
function insertText(char: string) {
  const q = getQ(); if (!q) return
  const range = q.getSelection(true)
  q.insertText(range.index, char)
  q.setSelection(range.index + char.length)
}
function cmd(action: string) {
  const q = getQ(); if (!q) return
  if (action === 'undo') (q as any).history?.undo()
  else if (action === 'redo') (q as any).history?.redo()
  else if (action === 'removeFormat') {
    const range = q.getSelection()
    if (range) q.removeFormat(range.index, range.length)
  }
}
</script>

<style scoped>
.rich-toolbar {
  background: white;
  border: 1px solid #d0d0d0;
  border-radius: 2px;
  margin-bottom: 6px;
  position: sticky;
  top: 0;
  z-index: 10;
}
.toolbar-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  padding: 4px 8px;
  gap: 2px;
}
.tb-group {
  display: inline-flex;
  align-items: center;
  gap: 1px;
  margin-right: 4px;
  padding-right: 4px;
  border-right: 1px solid #e4e7ed;
}
.tb-group:last-child { border-right: none; }

.tb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  padding: 0 3px;
  border: 1px solid transparent;
  border-radius: 2px;
  background: none;
  cursor: pointer;
  font-size: 12px;
  color: #333;
  line-height: 1;
  transition: background 0.15s;
}
.tb-btn:hover { background: #f0f0f0; border-color: #d0d0d0; }
.tb-btn.active { background: #e6f0ff; border-color: #409eff; color: #409eff; }

.tb-select {
  height: 24px;
  border: 1px solid #d0d0d0;
  border-radius: 2px;
  font-size: 12px;
  padding: 0 2px;
  cursor: pointer;
  background: white;
}

.sym { font-size: 13px; font-weight: normal; }
</style>
