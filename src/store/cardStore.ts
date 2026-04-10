import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { getPageSize } from '@/utils/pageSize'
import type { AnswerSheetData, PageConfig, CardHeader, Question, Partition, StudentInfoId } from '@/types'

const STORAGE_KEY = 'answer_sheet_draft'

// ─── 默认值 ───────────────────────────────────────────────

const DEFAULT_HEADER: CardHeader = {
    title: '请输入答题卡标题',
    schNumCount: 8,
    schNumType: 2,
    isNoteExist: 1,
    isCustomHeader: 0,
    isPaperKaohao: 0,
    headerTitle: [
        { text: '答题前请将姓名、班级、考场、座号和准考证号填写清楚。' },
        { text: '客观题答题,必须使用2B铅笔填涂,修改时用橡皮擦干净。' },
        { text: '主观题必须使用黑色签字笔书写。' },
        { text: '必须在题号对应的答题区域内作答,超出答题区域书写无效。' },
        { text: '保持答卷清洁完整。' },
    ],
    studentInfos: [1, 2, 3, 4, 6],  // 考号、姓名、学校、班级、座号
}

function buildDefaultPageConfig(): PageConfig {
    const pageSize = 'A3'
    const blockCount = 2
    const sized = getPageSize(pageSize, blockCount, 0)
    return {
        pageSize,
        blockCount,
        isScorePoint: 0,
        isSecret: 0,
        printType: 2,
        isBlock: 1,
        isPageQRcode: 1,
        eachMark: 0,
        isPartition: 0,
        isRedCard: 0,
        arrayType_OTQ: 0,
        regularMark: 1,
        isShowTitle: 0,
        isCode: 1,
        isAbPaper: 0,
        pageWidth: 0,
        pageHeight: 0,
        marginLeft: 0,
        marginRight: 0,
        ...sized,
    } as PageConfig
}

// ─── Store ────────────────────────────────────────────────

export const useCardStore = defineStore('card', () => {
    // 从 localStorage 恢复草稿
    function loadFromStorage(): Partial<AnswerSheetData> | null {
        try {
            const raw = localStorage.getItem(STORAGE_KEY)
            return raw ? JSON.parse(raw) : null
        } catch { return null }
    }

    const saved = loadFromStorage()

    const cardId = ref<string | null>(saved?.id ?? null)
    const pageConfig = ref<PageConfig>(
        saved?.pageConfig
            ? { ...buildDefaultPageConfig(), ...saved.pageConfig }
            : buildDefaultPageConfig()
    )
    const header = ref<CardHeader>(
        saved?.header ?? { ...DEFAULT_HEADER, studentInfos: [...DEFAULT_HEADER.studentInfos] }
    )
    const questions = ref<Question[]>(saved?.questions ?? [])
    const partitions = ref<Partition[]>(saved?.partitions ?? [])

    // ── computed ──

    const totalScore = computed(() =>
        questions.value.reduce((sum, q) => sum + (q.totalScore || 0), 0)
    )

    const layoutDesc = computed(() => ({
        sizeLabel: pageConfig.value.pageSize === 'A4' ? 'A4/B5纸' : 'A3/B4/8K纸',
        colLabel: ({ 1: '一栏', 2: '两栏', 3: '三栏' } as Record<number, string>)[pageConfig.value.blockCount] ?? '两栏',
        modeLabel: pageConfig.value.isScorePoint > 0 ? '先阅后扫' : '线上阅卷',
    }))

    // ── 自动持久化 ──
    function persist() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                id: cardId.value,
                pageConfig: pageConfig.value,
                header: header.value,
                questions: questions.value,
                partitions: partitions.value,
            }))
        } catch { /* 存储满了忽略 */ }
    }

    // ── actions ──

    /** 更新页面配置，自动重算页面尺寸 */
    function updatePageConfig(updates: Partial<PageConfig>) {
        const merged = { ...pageConfig.value, ...updates }
        const sized = getPageSize(merged.pageSize, merged.blockCount, merged.isSecret)
        pageConfig.value = { ...merged, ...sized } as PageConfig
        persist()
    }

    /** 更新页眉配置 */
    function updateHeader(updates: Partial<CardHeader>) {
        header.value = { ...header.value, ...updates }
        persist()
    }

    /** 更新学生信息字段列表（考号 id=1 始终保留在首位） */
    function updateStudentInfos(ids: StudentInfoId[]) {
        const withNum = ids.includes(1) ? ids : [1 as StudentInfoId, ...ids]
        header.value = { ...header.value, studentInfos: withNum }
        persist()
    }

    /** 添加题目 */
    function addQuestion(question: Question) {
        question.index = questions.value.length
        questions.value.push(question)
        persist()
    }

    /** 更新题目 */
    function updateQuestion(id: string, updates: Partial<Question>) {
        const idx = questions.value.findIndex(q => q.id === id)
        if (idx !== -1) {
            questions.value[idx] = { ...questions.value[idx], ...updates } as Question
            persist()
        }
    }

    /** 删除题目，重新编排 index */
    function deleteQuestion(id: string) {
        questions.value = questions.value
            .filter(q => q.id !== id)
            .map((q, i) => ({ ...q, index: i }))
        persist()
    }

    /** 加载已有答题卡数据 */
    function loadCard(data: Partial<AnswerSheetData>) {
        if (data.id !== undefined) cardId.value = data.id
        if (data.pageConfig) updatePageConfig(data.pageConfig)
        if (data.header) header.value = data.header
        if (data.questions) questions.value = data.questions
        if (data.partitions) partitions.value = data.partitions
        persist()
    }

    /** 导出当前答题卡数据 */
    function exportData(): AnswerSheetData {
        return {
            id: cardId.value,
            pageConfig: pageConfig.value,
            header: header.value,
            questions: questions.value,
            partitions: partitions.value,
        }
    }

    return {
        cardId, pageConfig, header, questions, partitions,
        totalScore, layoutDesc,
        updatePageConfig, updateHeader, updateStudentInfos,
        addQuestion, updateQuestion, deleteQuestion,
        loadCard, exportData,
    }
})
