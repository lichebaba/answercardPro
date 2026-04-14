<template>
  <div class="card-header">
    <!-- 标题行 -->
    <div
      class="header-title"
      :contenteditable="editingTitle"
      :class="{ editing: editingTitle, placeholder: !cardStore.header.title || cardStore.header.title === DEFAULT_TITLE }"
      @click="startEditTitle"
      @blur="onTitleBlur"
      @keydown.enter.prevent="onTitleBlur"
      ref="titleRef"
    >{{ displayTitle }}</div>

    <!-- 学生信息行 -->
    <div class="student-info-row">
      <div class="info-fields">
        <span class="info-item" v-for="field in infoFields" :key="field.id">
          {{ field.label }}：<span class="info-line"></span>
        </span>
      </div>
      <el-button size="small" type="primary" class="edit-btn" @click="showStudentModal = true">
        编辑
      </el-button>
    </div>

    <!-- 注意事项 + 条形码区 -->
    <div class="header-bottom">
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

      <!-- 右：条形码区 / 考号填涂区 / 手写考号 -->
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
            <div>手写考号</div>
            <div class="handwrite-cells">
              <span class="handwrite-cell" v-for="n in cardStore.header.schNumCount" :key="n"></span>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>

  <!-- 学生信息编辑弹窗 -->
  <StudentInfoModal v-model="showStudentModal" />
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { useCardStore } from '@/store/cardStore'
import StudentInfoModal from '@/components/modals/StudentInfoModal.vue'

const cardStore = useCardStore()

const DEFAULT_TITLE = '请输入答题卡标题'
const editingTitle = ref(false)
const titleRef = ref<HTMLElement>()
const showStudentModal = ref(false)

const displayTitle = computed(() => cardStore.header.title || DEFAULT_TITLE)

const INFO_LABELS: Record<number, string> = {
  1: '考号', 2: '姓名', 3: '学校', 4: '班级', 5: '考场', 6: '座号', 7: '任课老师'
}
const infoFields = computed(() =>
  cardStore.header.studentInfos.map(id => ({ id, label: INFO_LABELS[id] || '' }))
)

function startEditTitle() {
  editingTitle.value = true
  nextTick(() => {
    if (titleRef.value) {
      // 如果是占位文字则清空
      if (titleRef.value.innerText.trim() === DEFAULT_TITLE) {
        titleRef.value.innerText = ''
      }
      titleRef.value.focus()
    }
  })
}

function onTitleBlur() {
  editingTitle.value = false
  const text = titleRef.value?.innerText?.trim() || ''
  cardStore.updateHeader({ title: text || DEFAULT_TITLE })
  if (titleRef.value) {
    titleRef.value.innerText = cardStore.header.title
  }
}
</script>

<style scoped>
/* 固定高度 76mm，对齐原始工程 CardStyle.Header_Height_S1=76 */
.card-header {
  border: 1px solid #333;
  margin-bottom: 0;
  height: 76mm;
  box-sizing: border-box;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

/* 标题行 */
.header-title {
  text-align: center;
  font-size: 18px;
  font-weight: bold;
  padding: 10px 8px;
  border-bottom: 1px solid #333;
  cursor: text;
  outline: none;
  min-height: 42px;
  color: #999;
}
.header-title.editing,
.header-title:focus {
  color: #303133;
  background: #f0f7ff;
}
.header-title:not(:empty) { color: #303133; }

/* 学生信息行 */
.student-info-row {
  display: flex;
  align-items: center;
  padding: 6px 10px;
  border-bottom: 1px solid #333;
  gap: 8px;
}
.info-fields {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 0 16px;
  font-size: 13px;
}
.info-item { white-space: nowrap; }
.info-line {
  display: inline-block;
  width: 72px;
  border-bottom: 1px solid #333;
  vertical-align: middle;
  margin-left: 2px;
}
.edit-btn { flex-shrink: 0; }

/* 注意事项 + 条形码 两栏 */
.header-bottom {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

/* 左：注意事项 */
.notes-area {
  flex: 1;
  border-right: 1px solid #333;
  display: flex;
  flex-direction: column;
}
.notes-header {
  text-align: center;
  font-size: 14px;
  font-weight: bold;
  padding: 6px 0;
  border-bottom: 1px solid #333;
  letter-spacing: 4px;
}
.notes-list {
  flex: 1;
  padding: 6px 8px 6px 24px;
  margin: 0;
  font-size: 12px;
  line-height: 1.8;
}
.fill-marks {
  display: flex;
  gap: 24px;
  padding: 6px 10px;
  border-top: 1px solid #333;
  font-size: 12px;
  align-items: center;
}
.mark-item { display: flex; align-items: center; gap: 6px; }
.omr-filled {
  display: inline-block;
  width: 16px; height: 10px;
  background: #333;
  border-radius: 1px;
}
.omr-empty {
  display: inline-block;
  width: 14px; height: 14px;
  border: 1px solid #333;
}

/* 右：条形码区 */
.barcode-area {
  width: 220px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
}
.barcode-box {
  width: 100%;
  height: 120px;
  border: 1px dashed #999;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: #999;
  border-radius: 2px;
}

/* 考号填涂区 */
.omr-box { width: 100%; }
.omr-title { text-align: center; font-size: 12px; margin-bottom: 4px; }
.omr-grid { display: flex; gap: 2px; justify-content: center; }
.omr-col { display: flex; flex-direction: column; gap: 1px; }
.omr-cell {
  width: 16px; height: 14px;
  border: 1px solid #333;
  font-size: 9px;
  text-align: center;
  line-height: 14px;
}
.num-label { background: #f5f5f5; font-weight: bold; }

/* 手写考号 */
.handwrite-box { text-align: center; font-size: 12px; }
.handwrite-cells { display: flex; gap: 2px; margin-top: 6px; justify-content: center; }
.handwrite-cell {
  width: 20px; height: 24px;
  border: 1px solid #333;
  display: inline-block;
}
</style>
