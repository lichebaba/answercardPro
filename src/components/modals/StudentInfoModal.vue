<template>
  <el-dialog
    v-model="visible"
    title=""
    width="520px"
    :show-close="true"
    :close-on-click-modal="false"
    class="student-info-dialog"
  >
    <div class="field-list">
      <label
        v-for="field in ALL_FIELDS"
        :key="field.id"
        class="field-item"
        :class="{ disabled: field.id === 1 }"
      >
        <el-checkbox
          :model-value="selected.includes(field.id)"
          :disabled="field.id === 1"
          @change="(v: boolean) => toggle(field.id, v)"
        />
        <span class="field-label">{{ field.label }}</span>
      </label>
    </div>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确认</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useCardStore } from '@/store/cardStore'
import type { StudentInfoId } from '@/types'

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
}>()

const cardStore = useCardStore()
const visible = ref(false)

// 所有可选字段
const ALL_FIELDS: Array<{ id: StudentInfoId; label: string }> = [
  { id: 1, label: '考号' },
  { id: 3, label: '学校' },
  { id: 2, label: '姓名' },
  { id: 4, label: '班级' },
  { id: 5, label: '考场' },
  { id: 6, label: '座号' },
  { id: 7, label: '任课老师' },
]

const selected = ref<StudentInfoId[]>([])

watch(() => props.modelValue, (v) => {
  if (v) {
    selected.value = [...cardStore.header.studentInfos]
    visible.value = true
  }
})

watch(visible, (v) => {
  if (!v) emit('update:modelValue', false)
})

function toggle(id: StudentInfoId, checked: boolean) {
  if (id === 1) return  // 考号不可取消
  if (checked) {
    selected.value = [...selected.value, id]
  } else {
    selected.value = selected.value.filter(i => i !== id)
  }
}

function handleConfirm() {
  cardStore.updateStudentInfos(selected.value)
  visible.value = false
}
</script>

<style scoped>
.field-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 0;
  padding: 8px 0;
}
.field-item {
  display: flex;
  align-items: center;
  gap: 4px;
  width: calc(100% / 4);
  cursor: pointer;
  font-size: 14px;
}
.field-item.disabled { cursor: default; }
.field-label { user-select: none; }
</style>
