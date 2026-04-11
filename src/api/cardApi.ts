/**
 * 答题卡接口封装
 * 对齐原始工程 cardActions.js 的接口格式
 */
import { useCardStore } from '@/store/cardStore'
import type { ApiAnswerSheetData } from '@/types'

const BASE_URL = '/api-old'

/**
 * 加载已有答题卡（编辑模式）
 * 对应原始工程 editCard action
 */
export async function fetchCard(id: string, type = 'card'): Promise<void> {
    const res = await fetch(`${BASE_URL}/${type}/${id}`, { credentials: 'same-origin' })
    const data = await res.json()
    if (data.code === 1) {
        const cardStore = useCardStore()
        cardStore.loadFromApi(data.data as ApiAnswerSheetData)
    } else {
        throw new Error(data.msg || '加载失败')
    }
}

/**
 * 加载组卷答题卡
 * 对应原始工程 fetchZujuanPaper action
 */
export async function fetchZujuanCard(zjId: string): Promise<void> {
    const res = await fetch(`${BASE_URL}/zj/${zjId}`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
    })
    const data = await res.json()
    if (data.code === 1) {
        const cardStore = useCardStore()
        cardStore.loadFromApi(data.data as ApiAnswerSheetData)
    } else {
        throw new Error(data.msg || '加载失败')
    }
}

/**
 * 保存答题卡
 * 对应原始工程 saveCard action
 */
export async function saveCard(): Promise<string> {
    const cardStore = useCardStore()
    const data = cardStore.exportData()
    const id = cardStore.cardId

    const url = id ? `${BASE_URL}/save/${id}` : `${BASE_URL}/save`
    const res = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            header: data.header,
            questions: data.questions,
            partitions: data.partitions,
            pageConfig: data.pageConfig,
        }),
    })
    const result = await res.json()
    if (result.code === 1) {
        return result.data?._id ?? id ?? ''
    }
    throw new Error(result.msg || '保存失败')
}
