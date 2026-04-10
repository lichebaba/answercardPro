<!--
  单张 A4 页面容器
  包含：页眉（首页）、题目内容区、页脚
  编排和预览共用
-->
<template>
  <div class="page-view" :class="{ 'red-card': isRedCard }">
    <!-- 密封线 -->
    <div v-if="isSecret" class="seal-line">
      <span class="seal-text">密封线内请勿作答</span>
    </div>

    <div class="page-inner" :class="{ 'has-seal': isSecret }">
      <!-- 页眉（仅首页） -->
      <slot name="header" />

      <!-- 题目内容 -->
      <div class="page-body">
        <slot />
      </div>

      <!-- 页脚 -->
      <div class="page-footer">
        <span class="footer-text">{{ footerText }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  footerText: string
  isFirst?: boolean
  isSecret?: boolean
  isRedCard?: boolean
}>()
</script>

<style scoped>
/* A4：794px × 1123px（96dpi） */
.page-view {
  width: 794px;
  min-height: 1123px;
  background: white;
  box-shadow: 0 2px 12px rgba(0,0,0,0.15);
  position: relative;
  box-sizing: border-box;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
}
.page-view.red-card { outline: 2px solid #f00; }

.seal-line {
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 28px;
  border-right: 2px dashed #999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
  z-index: 1;
}
.seal-text {
  writing-mode: vertical-rl;
  font-size: 10px;
  color: #666;
  letter-spacing: 2px;
}

.page-inner {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
}
.page-inner.has-seal { padding-left: 48px; }

.page-body { flex: 1; }

.page-footer {
  height: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px solid #e4e7ed;
  margin-top: 8px;
}
.footer-text {
  font-size: 12px;
  color: #606266;
}

@media print {
  .page-view {
    width: 210mm;
    min-height: 297mm;
    box-shadow: none;
    page-break-after: always;
  }
  .page-view:last-child { page-break-after: avoid; }
}
</style>
