<template>
  <div class="preview-card-header">
    <!-- 标题 -->
    <div class="preview-title">{{ cardStore.header.title }}</div>

    <!-- 学生信息行 -->
    <div class="preview-info-row">
      <span class="info-item" v-for="field in infoFields" :key="field.id">
        {{ field.label }}：<span class="info-line"></span>
      </span>
    </div>

    <!-- 注意事项 + 条形码区 -->
    <div class="preview-bottom">
      <!-- 左：注意事项 -->
      <div class="notes-area">
        <div class="notes-header">注 意 事 项</div>
        <ol class="notes-list">
          <li v-for="(note, i) in cardStore.header.headerTitle" :key="i">{{ note.text }}</li>
        </ol>
        <div class="fill-marks">
          <span class="mark-item">正确填涂 <span class="omr-filled"></span></span>
          <span class="mark-item">缺考标记 <span class="omr-empty"></span></span>
        </div>
      </div>

      <!-- 右：条形码 / 填涂区 / 手写 -->
      <div class="barcode-area">
        <template v-if="cardStore.header.schNumType === 2">
          <div class="barcode-box">贴条形码区</div>
        </template>
        <template v-else-if="cardStore.header.schNumType === 1">
          <div class="omr-box">
            <div class="omr-title">考号填涂区</div>
            <div class="omr-grid">
              <div class="omr-col" v-for="col in cardStore.header.schNumCount" :key="col">
                <div class="omr-cell num-label">{{ col }}</div>
                <div class="omr-cell" v-for="n in 10" :key="n">{{ n - 1 }}</div>
              </div>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="handwrite-box">
            <div class="hw-label">手写考号</div>
            <div class="handwrite-cells">
              <span class="handwrite-cell" v-for="n in cardStore.header.schNumCount" :key="n"></span>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useCardStore } from '@/store/cardStore'

const cardStore = useCardStore()

const INFO_LABELS: Record<number, string> = {
  1: '考号', 2: '姓名', 3: '学校', 4: '班级', 5: '考场', 6: '座号', 7: '任课老师'
}
const infoFields = computed(() =>
  cardStore.header.studentInfos.map(id => ({ id, label: INFO_LABELS[id] || '' }))
)
</script>

<style scoped>
.preview-card-header {
  border: 1px solid #333;
  margin-bottom: 8px;
}
.preview-title {
  text-align: center;
  font-size: 16px;
  font-weight: bold;
  padding: 8px;
  border-bottom: 1px solid #333;
}
.preview-info-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0 12px;
  padding: 5px 8px;
  font-size: 12px;
  border-bottom: 1px solid #333;
}
.info-item { white-space: nowrap; }
.info-line {
  display: inline-block;
  width: 64px;
  border-bottom: 1px solid #333;
  vertical-align: middle;
}
.preview-bottom {
  display: flex;
  min-height: 140px;
}
.notes-area {
  flex: 1;
  border-right: 1px solid #333;
  display: flex;
  flex-direction: column;
}
.notes-header {
  text-align: center;
  font-size: 13px;
  font-weight: bold;
  padding: 5px 0;
  border-bottom: 1px solid #333;
  letter-spacing: 4px;
}
.notes-list {
  flex: 1;
  padding: 5px 6px 5px 22px;
  margin: 0;
  font-size: 11px;
  line-height: 1.8;
}
.fill-marks {
  display: flex;
  gap: 20px;
  padding: 5px 8px;
  border-top: 1px solid #333;
  font-size: 11px;
  align-items: center;
}
.mark-item { display: flex; align-items: center; gap: 5px; }
.omr-filled { display: inline-block; width: 14px; height: 9px; background: #333; border-radius: 1px; }
.omr-empty { display: inline-block; width: 12px; height: 12px; border: 1px solid #333; }

.barcode-area {
  width: 180px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
}
.barcode-box {
  width: 100%;
  height: 100px;
  border: 1px dashed #999;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #999;
}
.omr-box { width: 100%; }
.omr-title { text-align: center; font-size: 11px; margin-bottom: 3px; }
.omr-grid { display: flex; gap: 1px; justify-content: center; }
.omr-col { display: flex; flex-direction: column; gap: 1px; }
.omr-cell { width: 14px; height: 12px; border: 1px solid #333; font-size: 8px; text-align: center; line-height: 12px; }
.num-label { background: #f5f5f5; font-weight: bold; }
.handwrite-box { text-align: center; font-size: 11px; }
.hw-label { margin-bottom: 5px; }
.handwrite-cells { display: flex; gap: 2px; justify-content: center; }
.handwrite-cell { width: 18px; height: 22px; border: 1px solid #333; display: inline-block; }
</style>
