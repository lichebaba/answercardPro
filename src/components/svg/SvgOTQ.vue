<!--
  客观题 SVG 渲染组件
  对齐原始工程 otqCalc.js + drawing.js 的绘制逻辑
  所有坐标单位 mm，通过 viewBox 映射到屏幕像素
-->
<template>
  <svg
    class="svg-otq"
    :viewBox="`0 0 ${W(pageWidth)} ${W(totalHeight)}`"
    :width="W(pageWidth)"
    :height="W(totalHeight)"
    xmlns="http://www.w3.org/2000/svg"
  >
    <!-- 外框（预览时显示） -->
    <rect
      v-if="showFrame"
      :x="W(frameOffset)" :y="W(frameOffset)"
      :width="W(pageWidth - frameOffset * 2)"
      :height="W(totalHeight - frameOffset)"
      fill="none" :stroke="strokeColor" :stroke-width="W(0.3)"
    />

    <!-- 标题（预览时通过 foreignObject 嵌入，编排时由外部 Quill 提供） -->
    <foreignObject
      v-if="titleHtml"
      :x="W(frameOffset + 1)" :y="W(0)"
      :width="W(pageWidth - frameOffset * 2 - 2)"
      :height="W((titleH ?? 0) + 2)"
    >
      <div xmlns="http://www.w3.org/1999/xhtml" class="svg-title" v-html="titleHtml"></div>
    </foreignObject>

    <!-- 每组 OMR -->
    <g v-for="(group, gi) in layout.groups" :key="gi">
      <g v-for="(item, ii) in group.items" :key="item.qNum">
        <!-- 题号 -->
        <text
          :x="W(group.x + OTQ.gridW - OTQ.paddingLeft)"
          :y="W(group.y + ii * OTQ.gridH + OTQ.gridH * 0.7)"
          :font-size="W(2.8)"
          text-anchor="end"
          font-family="Arial, sans-serif"
          :fill="strokeColor"
        >{{ item.qNum }}.</text>

        <!-- 选项圆圈 -->
        <g v-for="(_, oi) in item.opCount" :key="oi">
          <ellipse
            :cx="W(group.x + OTQ.gridW + oi * OTQ.gridW + OTQ.gridW / 2)"
            :cy="W(group.y + ii * OTQ.gridH + OTQ.gridH / 2)"
            :rx="W(OTQ.ormW / 2)"
            :ry="W(OTQ.ormH / 2)"
            fill="none"
            :stroke="strokeColor"
            :stroke-width="W(0.25)"
          />
          <text
            :x="W(group.x + OTQ.gridW + oi * OTQ.gridW + OTQ.gridW / 2)"
            :y="W(group.y + ii * OTQ.gridH + OTQ.gridH / 2 + 0.9)"
            :font-size="W(2.2)"
            text-anchor="middle"
            font-family="Arial, sans-serif"
            :fill="strokeColor"
          >{{ optLabel(item.type, oi) }}</text>
        </g>
      </g>
    </g>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { OTQ } from '@/utils/svgConstants'
import type { OTQPage } from '@/utils/otqLayout'
import type { OTQItem } from '@/types'

const props = defineProps<{
  layout: OTQPage
  pageWidth: number   // mm
  titleH?: number     // mm，可选，不传则不留标题空间
  titleHtml?: string  // 可选，不传则不渲染 foreignObject
  showFrame?: boolean // 是否显示外框，编排时不显示
  isRedCard?: boolean
}>()

const frameOffset = OTQ.frameOffset / 2
const strokeColor = computed(() => props.isRedCard ? '#FF0000' : '#000000')
const totalHeight = computed(() => props.layout.height)

// mm → viewBox 单位（1mm = 3.7795px at 96dpi，这里用 3.78 保持精度）
function W(mm: number): number {
  return Math.round(mm * 3.7795 * 10) / 10
}

function optLabel(type: number, idx: number): string {
  return type === 0 ? OTQ.JUDGE[idx] : OTQ.CHOICE[idx]
}
</script>

<style scoped>
.svg-otq { display: block; overflow: visible; }
.svg-otq :deep(.svg-title) {
  font-size: 13px;
  font-family: 'Microsoft YaHei', sans-serif;
  line-height: 1.4;
  padding: 2px 4px;
}
</style>
