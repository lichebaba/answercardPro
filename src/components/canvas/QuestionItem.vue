<template>
  <div
    class="question-item"
    :class="{ selected: isSelected }"
    @click.stop="uiStore.selectQuestion(question.id)"
  >
    <div class="question-content">
      <!-- 客观题：富文本标题（Quill）+ SVG OMR -->
      <template v-if="question.type === 'OTQ'">
        <RichTitleEditor
          :editor-id="`editor-${question.id}`"
          :model-value="question.title"
          @update:model-value="(v: string) => cardStore.updateQuestion(question.id, { title: v })"
        />

        <!-- SVG OMR 区域，占满全宽，hover 时浮出控制区 -->
        <div class="otq-body">
          <div
            v-for="(page, pi) in otqPages"
            :key="pi"
            class="otq-page-block"
          >
            <SvgOTQ
              :layout="page"
              :page-width="svgWidth"
              :show-frame="false"
            />
          </div>

          <!-- hover 浮出控制区 -->
          <div class="otq-controls" @click.stop>
            <div class="group-size-ctrl">
              <span class="ctrl-label">每组题数</span>
              <button class="ctrl-btn" @click="changeGroupSize(-1)">−</button>
              <span class="ctrl-val">{{ (question as OTQQuestion).groupSize }}</span>
              <button class="ctrl-btn" @click="changeGroupSize(1)">+</button>
            </div>
            <el-button size="small" type="primary" plain @click.stop="handleEdit">修改</el-button>
            <el-button size="small" type="danger" plain @click.stop="handleDelete">删除</el-button>
          </div>
        </div>
      </template>

      <!-- 填空题 -->
      <template v-else-if="question.type === 'BFQ'">
        <div class="other-body">
          <div class="bfq-preview">
            <span v-for="item in (question as BFQQuestion).items" :key="item.qNum">
              {{ item.qNum }}.
              <span v-for="v in item.vacate" :key="v" class="blank-line"></span>
            </span>
          </div>
          <div class="hover-actions" @click.stop>
            <el-button size="small" type="primary" plain @click.stop="handleEdit">修改</el-button>
            <el-button size="small" type="danger" plain @click.stop="handleDelete">删除</el-button>
          </div>
        </div>
      </template>

      <!-- 解答题 -->
      <template v-else-if="question.type === 'SAQ'">
        <div class="other-body">
          <div class="saq-preview">
            <div v-for="item in (question as SAQQuestion).items" :key="item.qNum" class="saq-item">
              <div class="saq-title">第{{ item.qNum }}题（{{ item.score }}分）</div>
              <div v-for="l in Math.min(item.lines, 3)" :key="l" class="answer-line"></div>
              <div v-if="item.lines > 3" class="more-lines">...共{{ item.lines }}行</div>
            </div>
          </div>
          <div class="hover-actions" @click.stop>
            <el-button size="small" type="primary" plain @click.stop="handleEdit">修改</el-button>
            <el-button size="small" type="danger" plain @click.stop="handleDelete">删除</el-button>
          </div>
        </div>
      </template>

      <!-- 作文 -->
      <template v-else-if="question.type === 'CPQ' || question.type === 'ECPQ'">
        <div class="other-body">
          <div class="composition-preview">
            <div v-for="r in Math.min((question as any).rows, 3)" :key="r" class="grid-row">
              <div v-for="c in Math.min((question as any).cols || 10, 10)" :key="c" class="grid-cell"></div>
            </div>
            <span class="more-hint">...共{{ (question as any).rows }}行</span>
          </div>
          <div class="hover-actions" @click.stop>
            <el-button size="small" type="primary" plain @click.stop="handleEdit">修改</el-button>
            <el-button size="small" type="danger" plain @click.stop="handleDelete">删除</el-button>
          </div>
        </div>
      </template>

      <!-- 非作答区 -->
      <template v-else-if="question.type === 'AUA'">
        <div class="other-body">
          <div class="aua-preview">
            <span class="aua-label">非作答区</span>
          </div>
          <div class="hover-actions" @click.stop>
            <el-button size="small" type="danger" plain @click.stop="handleDelete">删除</el-button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUiStore } from '@/store/uiStore'
import { useCardStore } from '@/store/cardStore'
import RichTitleEditor from './RichTitleEditor.vue'
import SvgOTQ from '@/components/svg/SvgOTQ.vue'
import { calcOTQLayout } from '@/utils/otqLayout'
import type { Question, BFQQuestion, SAQQuestion, OTQQuestion } from '@/types'

const props = defineProps<{
  question: Question
  otqPageOverride?: import('@/utils/otqLayout').OTQPage  // CardCanvas 传入指定分页
}>()
const uiStore = useUiStore()
const cardStore = useCardStore()

const isSelected = computed(() => uiStore.selectedQuestionId === props.question.id)

// 编排区 SVG 宽度（mm）
const svgWidth = computed(() => {
  const { marginLeft, marginRight, pageWidth } = cardStore.pageConfig
  return pageWidth > 0 ? pageWidth : (210 - marginLeft - marginRight)
})

// 编排区页面可用高度（mm）
const canvasPageH = computed(() => {
  const { pageHeight } = cardStore.pageConfig
  const h = pageHeight > 0 ? pageHeight : 297
  return h - 76 - 25 - 20
})

// 客观题分页布局（若外部传入 override 则只渲染那一页）
const otqPages = computed(() => {
  if (props.question.type !== 'OTQ') return []
  if (props.otqPageOverride) return [props.otqPageOverride]
  const q = props.question as OTQQuestion
  return calcOTQLayout(q.items, q.groupSize, svgWidth.value, canvasPageH.value, 0, canvasPageH.value,
    cardStore.pageConfig.arrayType_OTQ === 1)
})

function changeGroupSize(delta: number) {
  const q = props.question as OTQQuestion
  const next = Math.max(1, Math.min(20, q.groupSize + delta))
  cardStore.updateQuestion(q.id, { groupSize: next } as any)
}

function handleEdit() {
  const typeMap: Record<string, string> = {
    OTQ: 'otq', BFQ: 'bfq', SAQ: 'saq', CPQ: 'cpq', ECPQ: 'ecpq', OPQ: 'opq', AUA: 'aua',
  }
  uiStore.openModal({ type: typeMap[props.question.type] as any, editId: props.question.id })
}

function handleDelete() {
  cardStore.deleteQuestion(props.question.id)
}
</script>

<style scoped>
.question-item {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  margin-bottom: 8px;
  position: relative;
}
.question-item:hover { border-color: #409eff; }
.question-item.selected { border-color: #409eff; }
.question-content { padding: 8px; }

/* 客观题布局 */
.otq-body {
  position: relative;
}
.otq-page-block {
  width: 100%;
}
/* 分页切割线 */
.page-cut-line {
  display: flex;
  align-items: center;
  color: #f56c6c;
  font-size: 11px;
  margin: 6px 0;
  gap: 6px;
}
.page-cut-line::before,
.page-cut-line::after {
  content: '';
  flex: 1;
  border-top: 1px dashed #f56c6c;
}

/* hover 浮出控制区 */
.otq-controls {
  position: absolute;
  top: 0;
  right: 0;
  display: none;
  flex-direction: row;
  align-items: center;
  gap: 8px;
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 6px 12px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.12);
  z-index: 10;
  white-space: nowrap;
}
.otq-body:hover .otq-controls { display: flex; }

.group-size-ctrl {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #606266;
}
.ctrl-label { white-space: nowrap; }
.ctrl-btn {
  width: 26px; height: 26px;
  border: 1px solid #dcdfe6;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  display: flex; align-items: center; justify-content: center;
}
.ctrl-btn:hover { border-color: #409eff; color: #409eff; }
.ctrl-val { min-width: 20px; text-align: center; font-weight: 600; font-size: 15px; }

/* 其他题型布局 */
.other-body {
  position: relative;
}

/* 通用 hover 浮出操作区 */
.hover-actions {
  position: absolute;
  top: 0;
  right: 0;
  display: none;
  flex-direction: column;
  gap: 6px;
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 8px 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.12);
  z-index: 10;
}
.other-body:hover .hover-actions { display: flex; }

/* 填空题 */
.bfq-preview { flex: 1; display: flex; flex-wrap: wrap; gap: 6px; font-size: 12px; }
.blank-line {
  display: inline-block;
  width: 40px; height: 1px;
  background: #333;
  margin: 0 2px;
  vertical-align: middle;
}

/* 解答题 */
.saq-preview { flex: 1; }
.saq-item { margin-bottom: 6px; }
.saq-title { font-size: 12px; font-weight: 600; margin-bottom: 4px; }
.answer-line { border-bottom: 1px solid #ccc; margin-bottom: 7px; }
.more-lines { font-size: 11px; color: #909399; }

/* 作文 */
.composition-preview { flex: 1; }
.grid-row { display: flex; }
.grid-cell { width: 11px; height: 11px; border: 1px solid #ccc; margin: 1px; }
.more-hint { font-size: 11px; color: #909399; display: block; margin-top: 2px; }

/* 非作答区 */
.aua-preview {
  flex: 1;
  height: 40px;
  background: repeating-linear-gradient(45deg, #f5f5f5, #f5f5f5 5px, #fff 5px, #fff 10px);
  display: flex; align-items: center; justify-content: center;
  border: 1px dashed #dcdfe6;
  border-radius: 2px;
}
.aua-label { color: #909399; font-size: 12px; }
</style>
