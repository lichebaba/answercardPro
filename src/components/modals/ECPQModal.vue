<template>
  <el-dialog v-model="visible" title="英语作文设置" width="440px" :close-on-click-modal="false">
    <el-form :model="form" label-width="90px">
      <el-form-item label="行数">
        <el-input-number v-model="form.rows" :min="5" :max="40" />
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
import { createECPQ } from '@/utils/questionFactory'

const uiStore = useUiStore()
const cardStore = useCardStore()
const visible = ref(false)
const form = reactive({ rows: 15, score: 25 })

watch(() => uiStore.modal.type, (type) => { if (type === 'ecpq') visible.value = true })
watch(visible, (v) => { if (!v) uiStore.closeModal() })

function handleSubmit() {
  cardStore.addQuestion(createECPQ(cardStore.questions.length, { ...form }))
  visible.value = false
}
</script>
