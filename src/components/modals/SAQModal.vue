<template>
  <el-dialog v-model="visible" title="解答题设置" width="440px" :close-on-click-modal="false">
    <el-form :model="form" label-width="90px">
      <el-form-item label="题号起始">
        <el-input-number v-model="form.startNum" :min="1" />
      </el-form-item>
      <el-form-item label="题目数量">
        <el-input-number v-model="form.count" :min="1" :max="20" />
      </el-form-item>
      <el-form-item label="每题行数">
        <el-input-number v-model="form.lines" :min="1" :max="30" />
      </el-form-item>
      <el-form-item label="行高(mm)">
        <el-input-number v-model="form.lineHeight" :min="6" :max="13" />
      </el-form-item>
      <el-form-item label="每题分值">
        <el-input-number v-model="form.score" :min="0" :step="0.5" :precision="1" />
      </el-form-item>
      <el-form-item label="显示横线">
        <el-switch v-model="form.showLine" :active-value="1" :inactive-value="0" />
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
import { createSAQ } from '@/utils/questionFactory'

const uiStore = useUiStore()
const cardStore = useCardStore()
const visible = ref(false)
const form = reactive({ startNum: 1, count: 1, lines: 8, lineHeight: 9, score: 10, showLine: 1 })

watch(() => uiStore.modal.type, (type) => { if (type === 'saq') visible.value = true })
watch(visible, (v) => { if (!v) uiStore.closeModal() })

function handleSubmit() {
  cardStore.addQuestion(createSAQ(cardStore.questions.length, { ...form } as any))
  visible.value = false
}
</script>
