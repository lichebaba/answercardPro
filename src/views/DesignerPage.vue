<template>
  <div class="app-container">
    <!-- 顶部导航 -->
    <header class="app-header">
      <span class="app-title">答题卡制作工具</span>
      <div class="header-right">
        <el-button link>回到平台</el-button>
      </div>
    </header>

    <!-- 富文本工具栏：紧贴导航栏下方，横跨全宽 -->
    <RichToolbar />

    <!-- 主体 -->    <div class="app-body">
      <!-- 左侧布局信息栏 -->
      <LayoutSidebar />

      <!-- 中间画布（始终 A4） -->
      <main class="app-canvas">
        <div class="canvas-scroll">
          <CardCanvas />
        </div>
      </main>

      <!-- 右侧设置面板 -->
      <aside class="app-sidebar">
        <SettingsPanel />
      </aside>
    </div>

    <!-- 所有弹窗 -->
    <LayoutModal />
    <OTQModal />
    <BFQModal />
    <SAQModal />
    <CPQModal />
    <ECPQModal />
  </div>
</template>

<script setup lang="ts">
import SettingsPanel from '@/components/SettingsPanel.vue'
import CardCanvas from '@/components/canvas/CardCanvas.vue'
import LayoutSidebar from '@/components/canvas/LayoutSidebar.vue'
import RichToolbar from '@/components/canvas/RichToolbar.vue'
import LayoutModal from '@/components/modals/LayoutModal.vue'
import OTQModal from '@/components/modals/OTQModal.vue'
import BFQModal from '@/components/modals/BFQModal.vue'
import SAQModal from '@/components/modals/SAQModal.vue'
import CPQModal from '@/components/modals/CPQModal.vue'
import ECPQModal from '@/components/modals/ECPQModal.vue'
</script>

<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Microsoft YaHei', sans-serif; background: #f0f2f5; }

.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}
.app-header {
  height: 50px;
  background: #1a6b3c;
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  flex-shrink: 0;
}
.app-title { font-size: 16px; font-weight: 600; }
.header-right .el-button { color: white; }

.app-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}
.app-sidebar {
  width: 280px;
  background: white;
  border-left: 1px solid #e4e7ed;
  overflow-y: auto;
  flex-shrink: 0;
}
.app-canvas {
  flex: 1;
  overflow: hidden;
  background: #f0f2f5;
}
.canvas-scroll {
  height: 100%;
  overflow: auto;
  /* sticky 定位的参照容器 */
  position: relative;
}
</style>
