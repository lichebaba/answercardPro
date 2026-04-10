<template>
  <el-dialog v-model="visible" title="答题卡布局设置" width="480px" :close-on-click-modal="false">
    <el-form label-width="90px">
      <!-- 纸张大小 -->
      <el-form-item label="纸张大小">
        <el-radio-group v-model="form.pageSize" @change="onPageSizeChange">
          <el-radio-button value="A3">
            <div class="layout-option">
              <el-icon><Document /></el-icon>
              <span>A3/B4/8K纸</span>
            </div>
          </el-radio-button>
          <el-radio-button value="A4">
            <div class="layout-option">
              <el-icon><Document /></el-icon>
              <span>A4/B5纸</span>
            </div>
          </el-radio-button>
        </el-radio-group>
      </el-form-item>

      <!-- 答题卡布局（栏数） -->
      <el-form-item label="答题卡布局">
        <el-radio-group v-model="form.blockCount" :disabled="form.pageSize === 'A4'">
          <el-radio-button :value="2">
            <div class="layout-option">
              <span>两栏</span>
            </div>
          </el-radio-button>
          <el-radio-button :value="3">
            <div class="layout-option">
              <span>三栏</span>
            </div>
          </el-radio-button>
        </el-radio-group>
      </el-form-item>

      <!-- 阅卷方式 -->
      <el-form-item label="阅卷方式">
        <el-radio-group v-model="form.isScorePoint">
          <el-radio :value="0">线上阅卷</el-radio>
          <el-radio :value="1">先阅后扫</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSubmit">创建</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { Document } from '@element-plus/icons-vue'
import { useCardStore } from '@/store/cardStore'
import { useUiStore } from '@/store/uiStore'

const cardStore = useCardStore()
const uiStore = useUiStore()

const visible = ref(false)
const form = reactive({
  pageSize: cardStore.pageConfig.pageSize,
  blockCount: cardStore.pageConfig.blockCount,
  isScorePoint: cardStore.pageConfig.isScorePoint,
})

watch(() => uiStore.modal.type, (type) => {
  if (type === 'layout') {
    form.pageSize = cardStore.pageConfig.pageSize
    form.blockCount = cardStore.pageConfig.blockCount
    form.isScorePoint = cardStore.pageConfig.isScorePoint
    visible.value = true
  }
})

watch(visible, (v) => { if (!v) uiStore.closeModal() })

function onPageSizeChange(val: string) {
  if (val === 'A4') form.blockCount = 1
  else if (form.blockCount === 1) form.blockCount = 2
}

function handleSubmit() {
  cardStore.updatePageConfig({
    pageSize: form.pageSize as any,
    blockCount: form.blockCount as any,
    isScorePoint: form.isScorePoint as any,
  })
  visible.value = false
}
</script>

<style scoped>
.layout-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
}
</style>
