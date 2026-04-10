<template>
  <el-dialog v-model="visible" title="语文作文设置" width="440px" :close-on-click-modal="false">
    <el-form :model="form" label-width="90px">
      <el-form-item label="行数">
        <el-input-number v-model="form.rows" :min="5" :max="40" />
      </el-form-item>
      <el-form-item label="列数">
        <el-input-number v-model="form.cols" :min="10" :max="30" />
      </el-form-item>
      <el-form-item label="分值">
        <el-input-number v-model="form.score" :min="0" :step="1" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSubmit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { useUiStore } from '@/store/uiStore'
import { useCardStore } from '@/store/cardStore'
import { createCPQ } from '@/utils/questionFactory'

const uiStore = useUiStore()
const cardStore = useCardStore()
const visible = ref(false)
const form = reactive({ rows: 20, cols: 20, score: 50 })

watch(() => uiStore.modal.type, (type) => { if (type === 'cpq') visible.value = true })
watch(visible, (v) => { if (!v) uiStore.closeModal() })

function handleSubmit() {
  cardStore.addQuestion(createCPQ(cardStore.questions.length, { ...form }))
  visible.value = false
}
</script>
