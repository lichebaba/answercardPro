<template>
  <div class="settings-panel">

    <!-- 设置答题卡基础信息 -->
    <div class="section-title">设置答题卡基础信息</div>
    <div class="settings-body">

      <!-- 密封线 -->
      <div class="setting-row">
        <el-checkbox v-model="isSecret" @change="onSecretChange">密封线</el-checkbox>
      </div>

      <!-- 密封线展开：打印方式 -->
      <div v-if="isSecret" class="setting-sub">
        <el-radio-group v-model="printType" @change="(v: number) => cardStore.updatePageConfig({ printType: v as any })">
          <el-radio :value="1">单面打印</el-radio>
          <el-radio :value="2">双面打印</el-radio>
        </el-radio-group>
      </div>

      <!-- 考号类型 -->
      <div class="setting-row">
        <el-radio-group v-model="schNumType" @change="onSchNumTypeChange">
          <el-radio :value="1">考号填涂区</el-radio>
          <el-radio :value="2">条形码</el-radio>
          <el-radio :value="3">手写考号</el-radio>
        </el-radio-group>
      </div>

      <!-- 注意事项 -->
      <div class="setting-row">
        <el-checkbox v-model="isNoteExist" @change="onNoteChange">注意事项与缺考标记</el-checkbox>
      </div>

      <!-- 每页考号 -->
      <div class="setting-row">
        <el-checkbox v-model="isPaperKaohao" @change="(v: boolean) => cardStore.updateHeader({ isPaperKaohao: v ? 1 : 0 })">
          每页填写考号
        </el-checkbox>
      </div>

      <el-divider style="margin: 8px 0" />

      <!-- AB卷 + 红色答题卡 -->
      <div class="setting-row two-col">
        <el-checkbox v-model="isAbPaper" @change="(v: boolean) => cardStore.updateHeader({ isAbPaper: v ? 1 : 0 })">
          存在AB卷
        </el-checkbox>
        <el-checkbox v-model="isRedCard" @change="(v: boolean) => cardStore.updatePageConfig({ isRedCard: v ? 1 : 0 })">
          红色答题卡
        </el-checkbox>
      </div>

      <!-- 竖向排列 + 分区 -->
      <div class="setting-row two-col">
        <el-checkbox v-model="arrayTypeOTQ" @change="(v: boolean) => cardStore.updatePageConfig({ arrayType_OTQ: v ? 1 : 0 })">
          客观题竖向排列
        </el-checkbox>
        <el-checkbox v-model="isPartition" @change="(v: boolean) => cardStore.updatePageConfig({ isPartition: v ? 1 : 0 })">
          分区答题卡
        </el-checkbox>
      </div>

      <!-- 自定义页眉 -->
      <div class="setting-row">
        <el-checkbox v-model="isCustomHeader" @change="(v: boolean) => cardStore.updateHeader({ isCustomHeader: v ? 1 : 0 })">
          自定义页眉
        </el-checkbox>
      </div>
    </div>

    <!-- 添加题目 -->
    <div class="section-title">添加题目</div>
    <div class="question-btns">
      <el-button size="small" @click="openModal('otq')">+ 客观题</el-button>
      <el-button size="small" @click="openModal('bfq')">+ 填空题</el-button>
      <el-button size="small" @click="openModal('saq')">+ 解答题</el-button>
      <el-button size="small" @click="openModal('opq')">+ 选做题</el-button>
      <el-button size="small" @click="openModal('ecpq')">+ 作文(英)</el-button>
      <el-button size="small" @click="openModal('cpq')">+ 作文(语)</el-button>
      <el-button size="small" @click="openModal('aua')">+ 非作答区</el-button>
    </div>

    <!-- 操作按钮 -->
    <div class="action-btns">
      <el-button type="success" @click="handlePreview">预览</el-button>
      <el-button type="primary" @click="handleDownload">下载</el-button>
    </div>

  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useCardStore } from '@/store/cardStore'
import { useUiStore } from '@/store/uiStore'
import type { ModalType } from '@/store/uiStore'

const cardStore = useCardStore()
const uiStore = useUiStore()
const router = useRouter()

const isSecret = computed({
  get: () => cardStore.pageConfig.isSecret === 1,
  set: (v) => cardStore.updatePageConfig({ isSecret: v ? 1 : 0 }),
})
const printType = computed({
  get: () => cardStore.pageConfig.printType,
  set: (v) => cardStore.updatePageConfig({ printType: v }),
})
const schNumType = computed({
  get: () => cardStore.header.schNumType,
  set: (v) => cardStore.updateHeader({ schNumType: v }),
})
const isNoteExist = computed({
  get: () => cardStore.header.isNoteExist === 1,
  set: (v) => cardStore.updateHeader({ isNoteExist: v ? 1 : 0 }),
})
const isPaperKaohao = computed({
  get: () => cardStore.header.isPaperKaohao === 1,
  set: (v) => cardStore.updateHeader({ isPaperKaohao: v ? 1 : 0 }),
})
const isAbPaper = computed({
  get: () => cardStore.header.isAbPaper === 1,
  set: (v) => cardStore.updateHeader({ isAbPaper: v ? 1 : 0 }),
})
const isRedCard = computed({
  get: () => cardStore.pageConfig.isRedCard === 1,
  set: (v) => cardStore.updatePageConfig({ isRedCard: v ? 1 : 0 }),
})
const arrayTypeOTQ = computed({
  get: () => cardStore.pageConfig.arrayType_OTQ === 1,
  set: (v) => cardStore.updatePageConfig({ arrayType_OTQ: v ? 1 : 0 }),
})
const isPartition = computed({
  get: () => cardStore.pageConfig.isPartition === 1,
  set: (v) => cardStore.updatePageConfig({ isPartition: v ? 1 : 0 }),
})
const isCustomHeader = computed({
  get: () => cardStore.header.isCustomHeader === 1,
  set: (v) => cardStore.updateHeader({ isCustomHeader: v ? 1 : 0 }),
})

function onSecretChange(val: boolean) {
  cardStore.updatePageConfig({ isSecret: val ? 1 : 0 })
  // 勾选密封线时默认双面打印
  if (val) cardStore.updatePageConfig({ printType: 2 })
}

function onSchNumTypeChange(val: number) {
  const updates: any = { schNumType: val }
  if (val === 3) updates.isNoteExist = 0
  cardStore.updateHeader(updates)
}

function onNoteChange(val: boolean) {
  if (cardStore.header.schNumType === 3 && val) {
    ElMessage.warning('手写考号模式下不支持注意事项')
    return
  }
  cardStore.updateHeader({ isNoteExist: val ? 1 : 0 })
}

function openModal(type: ModalType) {
  uiStore.openModal({ type, nextStartNum: cardStore.nextStartNum })
}

function handlePreview() {
  router.push('/preview')
}

function handleDownload() {
  ElMessage.info('下载功能开发中')
}
</script>

<style scoped>
.settings-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* 布局信息栏样式已移至 LayoutSidebar */
.section-title {
  background: #f5f7fa;
  border-top: 1px solid #e4e7ed;
  border-bottom: 1px solid #e4e7ed;
  padding: 7px 12px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.settings-body {
  padding: 8px 12px;
}
.setting-row {
  margin-bottom: 8px;
  font-size: 13px;
}
/* 密封线展开的子选项 */
.setting-sub {
  margin: -4px 0 8px 22px;
  padding: 6px 10px;
  background: #f5f7fa;
  border-radius: 4px;
  border-left: 2px solid #409eff;
}
.two-col {
  display: flex;
  gap: 12px;
}

.question-btns {
  padding: 8px 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.action-btns {
  margin-top: auto;
  padding: 12px;
  display: flex;
  gap: 8px;
  border-top: 1px solid #e4e7ed;
}
.action-btns .el-button { flex: 1; }
</style>
