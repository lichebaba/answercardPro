<template>
  <div class="preview-page">
    <!-- 顶部导航（打印时隐藏） -->
    <header class="preview-header no-print">
      <el-button class="download-btn" size="small" @click="handleDownload">下载答题卡</el-button>
      <span class="preview-title">答题卡预览</span>
    </header>

    <!-- 预览内容区 -->
    <div class="preview-body" ref="printArea">
      <div
        v-for="(block, idx) in renderBlocks"
        :key="idx"
        class="paper-wrapper"
      >
        <!-- 左侧定位锚点 -->
        <div class="anchor-col no-print">
          <span class="anchor-mark" v-for="i in 3" :key="i"></span>
        </div>

        <!-- 答题卡内容（打印单元） -->
        <div class="paper-block print-page" :style="paperStyle">
          <PreviewHeader v-if="block.isFirst" />
          <div class="preview-questions">
            <PreviewQuestion
              v-for="q in block.questions"
              :key="q.id"
              :question="q"
            />
          </div>
          <div class="paper-footer">
            <span>第 {{ block.pageIndex }} 页 / 共 {{ totalPages }} 页</span>
          </div>
        </div>

        <!-- 右侧定位锚点 -->
        <div class="anchor-col no-print">
          <span class="anchor-mark" v-for="i in 3" :key="i"></span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCardStore } from '@/store/cardStore'
import PreviewHeader from '@/components/preview/PreviewHeader.vue'
import PreviewQuestion from '@/components/preview/PreviewQuestion.vue'

const cardStore = useCardStore()
const printArea = ref<HTMLElement>()

// 每栏纸张尺寸（屏幕显示用 px，打印用 mm）
const paperStyle = computed(() => {
  const { pageSize, blockCount } = cardStore.pageConfig
  if (pageSize === 'A4') return { width: '794px', minHeight: '1123px' }
  const colWidthPx = Math.round((420 / blockCount) * (96 / 25.4))
  return { width: `${colWidthPx}px`, minHeight: '1123px' }
})

const renderBlocks = computed(() => {
  const { blockCount } = cardStore.pageConfig
  const qs = cardStore.questions
  if (qs.length === 0) return [{ isFirst: true, questions: [], pageIndex: 1 }]
  const perBlock = Math.ceil(qs.length / blockCount)
  return Array.from({ length: blockCount }, (_, i) => ({
    isFirst: i === 0,
    questions: qs.slice(i * perBlock, (i + 1) * perBlock),
    pageIndex: i + 1,
  }))
})

const totalPages = computed(() => renderBlocks.value.length)

// 直接调用浏览器打印 → 矢量 PDF，完全清晰
function handleDownload() {
  window.print()
}
</script>

<style scoped>
.preview-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: #e8e8e8;
}
.preview-header {
  height: 44px;
  background: #1ab394;
  display: flex;
  align-items: center;
  padding: 0 16px;
  position: relative;
  flex-shrink: 0;
}
.preview-title {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  color: white;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 1px;
}
.download-btn {
  background: #17a082;
  border-color: #17a082;
  color: white;
  z-index: 1;
}
.download-btn:hover { background: #148f73; border-color: #148f73; }

.preview-body {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  padding: 24px 0;
}
.paper-wrapper {
  display: flex;
  align-items: flex-start;
  margin-bottom: 24px;
}
.anchor-col {
  display: flex;
  flex-direction: column;
  padding: 20px 6px;
  gap: 60px;
}
.anchor-mark {
  display: block;
  width: 14px;
  height: 14px;
  background: #111;
}
.paper-block {
  background: white;
  box-sizing: border-box;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
}
.preview-questions { flex: 1; }
.paper-footer {
  text-align: center;
  font-size: 11px;
  color: #999;
  padding-top: 8px;
  border-top: 1px solid #eee;
  margin-top: 8px;
}
</style>

<!-- 全局打印样式（不能用 scoped） -->
<style>
@media print {
  /* 隐藏非打印元素 */
  .no-print { display: none !important; }

  /* 重置页面背景 */
  body { background: white !important; }

  /* 每个 paper-block 独占一页 */
  .print-page {
    width: 100% !important;
    min-height: auto !important;
    padding: 0 !important;
    page-break-after: always;
    box-shadow: none !important;
  }

  /* 最后一页不加分页符 */
  .print-page:last-child {
    page-break-after: avoid;
  }

  /* @page 控制纸张尺寸和边距 */
  /* 去掉浏览器自动加的日期、标题、URL 页眉页脚 */
  @page {
    size: A4 portrait;
    margin: 0;
  }

  /* 保证背景色/边框在打印时正常输出 */
  html {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* 内容自己控制边距，避免贴边 */
  .print-page {
    padding: 10mm 15mm !important;
  }
}
</style>