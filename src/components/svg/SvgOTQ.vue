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

    <!-- 标题（预览时嵌入） -->
    <foreignObject
      v-if="titleHtml"
      :x="W(frameOffset + 1)" :y="W(0)"
      :width="W(pageWidth - frameOffset * 2 - 2)"
      :height="W((titleH ?? 0) + 2)"
    >
      <div xmlns="http://www.w3.org/1999/xhtml" class="svg-title" v-html="titleHtml"></div>
    </foreignObject>

    <!-- 横向排列：题号在左，选项横排 -->
    <template v-if="!layout.vertical">
      <g v-for="(group, gi) in layout.groups" :key="gi">
        <g v-for="(item, ii) in group.items" :key="item.qNum">
          <!-- 题号 -->
          <text
            :x="W(group.x + OTQ.gridW * 0.9)"
            :y="W(group.y + ii * OTQ.gridH + OTQ.gridH * 0.68)"
            :font-size="W(2.8)"
            text-anchor="end"
            font-family="Arial, sans-serif"
            :fill="strokeColor"
          >{{ item.qNum }}.</text>
          <!-- 选项：横排圆角矩形 -->
          <g v-for="(_, oi) in item.opCount" :key="oi">
            <rect
              :x="W(group.x + OTQ.gridW + oi * OTQ.gridW + (OTQ.gridW - OTQ.ormW) / 2)"
              :y="W(group.y + ii * OTQ.gridH + (OTQ.gridH - OTQ.ormH) / 2)"
              :width="W(OTQ.ormW)" :height="W(OTQ.ormH)"
              :rx="W(OTQ.ormR)" :ry="W(OTQ.ormR)"
              fill="none" :stroke="strokeColor" :stroke-width="W(0.25)"
            />
            <text
              :x="W(group.x + OTQ.gridW + oi * OTQ.gridW + OTQ.gridW / 2)"
              :y="W(group.y + ii * OTQ.gridH + OTQ.gridH / 2 + 0.9)"
              :font-size="W(2.2)" text-anchor="middle"
              font-family="Arial, sans-serif" :fill="strokeColor"
            >{{ optLabel(item.type, oi) }}</text>
          </g>
        </g>
      </g>
    </template>

    <!-- 竖向排列：题号横排在顶部，选项竖排在下方 -->
    <template v-else>
      <g v-for="(group, gi) in layout.groups" :key="gi">
        <!-- 题号行（第0行） -->
        <g v-for="(item, ii) in group.items" :key="`num-${item.qNum}`">
          <text
            :x="W(group.x + ii * OTQ.gridW + OTQ.gridW / 2)"
            :y="W(group.y + OTQ.gridH * 0.68)"
            :font-size="W(2.6)"
            text-anchor="middle"
            font-family="Arial, sans-serif"
            :fill="strokeColor"
          >{{ item.qNum }}</text>
        </g>
        <!-- 选项行（第1行起，每行一个选项字母） -->
        <g v-for="(item, ii) in group.items" :key="`opt-${item.qNum}`">
          <g v-for="(_, oi) in item.opCount" :key="oi">
            <rect
              :x="W(group.x + ii * OTQ.gridW + (OTQ.gridW - OTQ.ormW) / 2)"
              :y="W(group.y + (oi + 1) * OTQ.gridH + (OTQ.gridH - OTQ.ormH) / 2)"
              :width="W(OTQ.ormW)" :height="W(OTQ.ormH)"
              :rx="W(OTQ.ormR)" :ry="W(OTQ.ormR)"
              fill="none" :stroke="strokeColor" :stroke-width="W(0.25)"
            />
            <text
              :x="W(group.x + ii * OTQ.gridW + OTQ.gridW / 2)"
              :y="W(group.y + (oi + 1) * OTQ.gridH + OTQ.gridH / 2 + 0.9)"
              :font-size="W(2.2)" text-anchor="middle"
              font-family="Arial, sans-serif" :fill="strokeColor"
            >{{ optLabel(item.type, oi) }}</text>
          </g>
        </g>
      </g>
    </template>
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { OTQ } from '@/utils/svgConstants'
import type { OTQPage } from '@/utils/otqLayout'

const props = defineProps<{
  layout: OTQPage
  pageWidth: number
  titleH?: number
  titleHtml?: string
  showFrame?: boolean
  isRedCard?: boolean
}>()

const frameOffset = OTQ.frameOffset / 2
const strokeColor = computed(() => props.isRedCard ? '#FF0000' : '#000000')
const totalHeight = computed(() => props.layout.height)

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
