<template>
  <el-dialog v-model="visible" title="填空题设置" width="440px" :close-on-click-modal="false">
    <el-form :model="form" label-width="90px">
      <el-form-item label="填空类型">
        <el-radio-group v-model="form.bfqType">
          <el-radio :value="1">短填空</el-radio>
          <el-radio :value="2">长填空</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="题号起始">
        <el-input-number v-model="form.startNum" :min="1" />
      </el-form-item>
      <el-form-item label="题目数量">
        <el-input-number v-model="form.count" :min="1" :max="50" />
      </el-form-item>
      <el-form-item label="每题空格数">
        <el-input-number v-model="form.vacate" :min="1" :max="10" />
      </el-form-item>
      <el-form-item v-if="form.bfqType === 1" label="每行空格数">
        <el-input-number v-model="form.blanksPerRow" :min="1" :max="10" />
      </el-form-item>
      <el-form-item label="每空分值">
        <el-input-number v-model="form.score" :min="0" :step="0.5" :precision="1" />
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
import { createBFQ } from '@/utils/questionFactory'

const uiStore = useUiStore()
const cardStore = useCardStore()
const visible = ref(false)
const form = reactive({ bfqType: 1, startNum: 1, count: 5, vacate: 1, blanksPerRow: 4, score: 2 })

watch(() => uiStore.modal.type, (type) => { if (type === 'bfq') visible.value = true })
watch(visible, (v) => { if (!v) uiStore.closeModal() })

function handleSubmit() {
  cardStore.addQuestion(createBFQ(cardStore.questions.length, { ...form }))
  visible.value = false
}
</script>
