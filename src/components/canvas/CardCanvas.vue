<template>
  <div class="canvas-wrapper" @click="uiStore.selectQuestion(null)">

    <div class="a4-page" :class="{ 'red-card': cardStore.pageConfig.isRedCard === 1 }">
      <!-- 密封线 -->
      <div v-if="cardStore.pageConfig.isSecret === 1" class="seal-line">
        <span class="seal-text">密封线内请勿作答</span>
      </div>

      <!-- 内容区（密封线时右移） -->
      <div class="page-content" :class="{ 'has-seal': cardStore.pageConfig.isSecret === 1 }">
        <!-- 页眉 -->
        <CardHeader />

        <!-- 题目区域 -->
        <div class="questions-area">
          <div v-if="cardStore.questions.length === 0" class="empty-hint">
            点击右侧"添加题目"开始设计答题卡
          </div>
          <QuestionItem
            v-for="question in cardStore.questions"
            :key="question.id"
            :question="question"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useCardStore } from '@/store/cardStore'
import { useUiStore } from '@/store/uiStore'
import CardHeader from './CardHeader.vue'
import QuestionItem from './QuestionItem.vue'

const cardStore = useCardStore()
const uiStore = useUiStore()
</script>

<style scoped>
.canvas-wrapper {
  display: flex;
  justify-content: center;
  padding: 24px 16px;
  min-height: 100%;
}

.a4-page {
  width: 794px;
  min-height: 1123px;
  background: white;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  position: relative;
  box-sizing: border-box;
  flex-shrink: 0;
}
.a4-page.red-card { outline: 2px solid #f00; }

/* 密封线 */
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

.page-content {
  padding: 20px;
}
.page-content.has-seal {
  padding-left: 48px;
}

.questions-area { padding-top: 8px; min-height: 200px; }

.empty-hint {
  text-align: center;
  color: #c0c4cc;
  padding: 60px 0;
  font-size: 14px;
}

@media print {
  .a4-page {
    width: 210mm;
    min-height: 297mm;
    box-shadow: none;
  }
}
</style>
