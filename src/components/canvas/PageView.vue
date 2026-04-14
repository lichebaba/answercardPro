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
/*
  页面尺寸对齐原始工程 displayDpi=100：
    296mm / 25.4 * 100 = 1165px  (页面总高)
    210mm / 25.4 * 100 = 827px   (A4宽，实际用 pageWidth mm 计算)
  这里用 mm 单位直接写，浏览器按 96dpi 渲染，
  但 calPages 用 displayDpi=100 计算，两者通过 mm 单位对齐。
*/
.page-view {
  /* 296mm × 210mm，对齐原始工程 A4Paper.height=296 */
  width: 210mm;
  height: 296mm;
  background: white;
  box-shadow: 0 2px 12px rgba(0,0,0,0.15);
  position: relative;
  box-sizing: border-box;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.page-view.red-card { outline: 2px solid #f00; }

.seal-line {
  position: absolute;
  left: 0; top: 0; bottom: 0;
  /* 22mm 密封线宽，对齐 CardStyle.SecretWidth */
  width: 22mm;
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
  /* Page_Header_Height=20mm 上边距，左右边距由 pageConfig.marginLeft 决定，这里用 15mm */
  padding: 20mm 15mm 0 15mm;
  box-sizing: border-box;
}
.page-inner.has-seal { padding-left: 37mm; /* 22mm seal + 15mm margin */ }

.page-body {
  flex: 1;
  overflow: hidden;  /* 内容区裁剪，不撑大页面 */
  min-height: 0;     /* flex 子元素需要此属性才能正确裁剪 */
}

/* 页脚：Page_Footer_Height=25mm，对齐原始工程 */
.page-footer {
  height: 25mm;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px solid #e4e7ed;
  flex-shrink: 0;
}
.footer-text {
  font-size: 12px;
  color: #606266;
}

@media print {
  .page-view {
    width: 210mm;
    height: 296mm;
    box-shadow: none;
    page-break-after: always;
  }
  .page-view:last-child { page-break-after: avoid; }
}
</style>
