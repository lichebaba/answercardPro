import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { QuestionTypeValue } from '@/constants/questionTypes'

// 当前打开的弹窗类型
export type ModalType = 'layout' | 'otq' | 'bfq' | 'saq' | 'cpq' | 'ecpq' | 'opq' | 'aua' | null

export interface ModalPayload {
    type: ModalType
    editId?: string
    questionType?: QuestionTypeValue
    nextStartNum?: number   // 新增题目时的默认起始题号
}

export const useUiStore = defineStore('ui', () => {
    const modal = ref<ModalPayload>({ type: null })
    const selectedQuestionId = ref<string | null>(null)

    function openModal(payload: ModalPayload) {
        modal.value = payload
    }

    function closeModal() {
        modal.value = { type: null }
    }

    function selectQuestion(id: string | null) {
        selectedQuestionId.value = id
    }

    return { modal, selectedQuestionId, openModal, closeModal, selectQuestion }
})
