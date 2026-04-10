<template>
  <div class="layout-sidebar">
    <div class="layout-block">
      <div class="layout-header">
        <span class="layout-title">布局</span>
        <span class="layout-edit" @click="uiStore.openModal({ type: 'layout' })">修改</span>
      </div>
      <div class="layout-desc">
        <div>{{ cardStore.layoutDesc.sizeLabel }}</div>
        <div>{{ cardStore.layoutDesc.colLabel }}</div>
        <div>{{ cardStore.layoutDesc.modeLabel }}</div>
      </div>
    </div>
    <div class="total-score">
      当前总分：<em>{{ cardStore.totalScore }}</em> 分
    </div>
  </div>
</template>

<script setup lang="ts">
import { useCardStore } from '@/store/cardStore'
import { useUiStore } from '@/store/uiStore'

const cardStore = useCardStore()
const uiStore = useUiStore()
</script>

<style scoped>
.layout-sidebar {
  width: 88px;
  flex-shrink: 0;
  padding: 12px 8px;
  background: white;
  border-right: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-size: 12px;
  color: #303133;
}

.layout-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}
.layout-title { font-weight: 700; font-size: 13px; }
.layout-edit {
  color: #409eff;
  cursor: pointer;
  font-size: 12px;
}
.layout-edit:hover { text-decoration: underline; }

.layout-desc {
  display: flex;
  flex-direction: column;
  gap: 3px;
  color: #606266;
  font-size: 12px;
}

.total-score {
  font-size: 12px;
  color: #606266;
  line-height: 1.6;
}
.total-score em {
  display: block;
  font-style: normal;
  font-weight: 700;
  font-size: 22px;
  color: #e6a23c;
  line-height: 1.2;
}
</style>
