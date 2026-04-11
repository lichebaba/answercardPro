/**
 * 全局排版引擎
 * 完全对齐原始工程 calPages.js 的核心逻辑：
 *
 * 关键设计：
 * - surplusHeight 是跨题目共享的全局剩余高度
 * - 每道题的计算函数接收当前剩余高度，返回分页数组
 * - 分页数组中空对象 {} 表示"需要换页"
 * - calPages 根据分页数组维护 pageKey 和 surplusHeight
 */
import { calcOTQLayout } from './otqLayout'
import type { Question, OTQQuestion, SAQQuestion, CPQQuestion, ECPQQuestion, AUAQuestion, BFQQuestion } from '@/types'
import type { OTQPage } from './otqLayout'

// ─── 尺寸常量（mm），对齐原始工程 CardStyle ───────────────
const HEADER_H = 76    // 首页页眉高度
const PAGE_HEADER_H = 20    // 每页顶部页头
const FOOTER_H = 25    // 页脚高度
const Q_INTERVAL = 2     // 题目间距
const LINE_H = 9     // 默认行高
const GRID_H = 8     // 作文格子高
const GAP_H = 1     // 作文行间距
const ECPQ_LINE_H = 8     // 英语作文行高
const TITLE_LINE_H = 6     // 富文本标题每行高度

// ─── 类型定义 ─────────────────────────────────────────────

export interface PageSlot {
    pageKey: number
    pageIndex: number
    columnOrder: number
    isFirst: boolean
    questionSlots: QuestionSlot[]
    footerText: string
}

export interface QuestionSlot {
    questionId: string
    type: string
    otqPage?: OTQPage
    saqItemRange?: { start: number; end: number }
    startRow?: number
    rowCount?: number
    segIndex: number
    isFirst: boolean
}

// ─── 工具函数 ─────────────────────────────────────────────

/** 估算富文本标题高度（mm） */
function titleH(html: string): number {
    if (!html) return 0
    const text = html.replace(/<[^>]+>/g, '').trim()
    const lines = Math.max(1, Math.ceil(text.length / 40))
    return lines * TITLE_LINE_H + 1
}

/** 解答题单个 item 高度 */
function saqItemH(item: { lines: number; lineHeight: number }): number {
    return TITLE_LINE_H + item.lines * item.lineHeight + Q_INTERVAL
}

// ─── 主函数 ───────────────────────────────────────────────

export function calPages(
    questions: Question[],
    pageWidth: number,
    pageHeight: number,
    blockCount: number,
    options: { verticalOTQ?: boolean } = {},
): PageSlot[] {
    const pages: PageSlot[] = []

    // 首页可用高度（减去页眉）
    const firstPageH = pageHeight - HEADER_H - PAGE_HEADER_H - FOOTER_H
    // 后续页可用高度
    const fullPageH = pageHeight - PAGE_HEADER_H - FOOTER_H

    let pageKey = 1
    // surplusHeight：当前页剩余高度，跨题目共享（对齐原始工程）
    let surplusHeight = firstPageH
    let currentSlots: QuestionSlot[] = []

    /** 封存当前页，开始新页 */
    function newPage() {
        const colOrder = ((pageKey - 1) % blockCount) + 1
        const pageIndex = Math.ceil(pageKey / blockCount)
        pages.push({
            pageKey,
            pageIndex,
            columnOrder: colOrder,
            isFirst: pageKey === 1,
            questionSlots: currentSlots,
            footerText: `第 ${pageIndex}-${colOrder} 页`,
        })
        pageKey++
        currentSlots = []
        surplusHeight = fullPageH
    }

    for (const q of questions) {
        switch (q.type) {

            // ── 客观题 ────────────────────────────────────────────
            case 'OTQ': {
                const otq = q as OTQQuestion
                const th = titleH(otq.title)

                const result = calcOTQLayout(
                    otq.items, otq.groupSize, pageWidth,
                    surplusHeight, th, fullPageH,
                    options.verticalOTQ,
                )

                // 第一页是空占位（整题放不下，需要先换页）
                if (result.pages[0]?.groups.length === 0) {
                    newPage()
                    // 换页后重新计算
                    const r2 = calcOTQLayout(
                        otq.items, otq.groupSize, pageWidth,
                        surplusHeight, th, fullPageH,
                        options.verticalOTQ,
                    )
                    r2.pages.forEach((p2, i2) => {
                        if (i2 > 0) newPage()
                        currentSlots.push({
                            questionId: q.id, type: 'OTQ',
                            otqPage: p2, segIndex: i2, isFirst: i2 === 0,
                        })
                    })
                    surplusHeight = r2.remainH
                } else {
                    // 正常情况：逐页分配
                    result.pages.forEach((page, idx) => {
                        if (idx > 0) newPage()
                        currentSlots.push({
                            questionId: q.id, type: 'OTQ',
                            otqPage: page, segIndex: idx, isFirst: idx === 0,
                        })
                    })
                    surplusHeight = result.remainH
                }
                break
            }

            // ── 解答题：按 item 逐个分页 ──────────────────────────
            case 'SAQ': {
                const saq = q as SAQQuestion
                const th = titleH(saq.title)
                let segIndex = 0
                let segStart = 0
                let usedH = th  // 第一片段包含标题

                for (let i = 0; i < saq.items.length; i++) {
                    const ih = saqItemH(saq.items[i])

                    if (usedH + ih > surplusHeight) {
                        // 保存当前片段
                        if (i > segStart) {
                            currentSlots.push({
                                questionId: q.id, type: 'SAQ',
                                saqItemRange: { start: segStart, end: i - 1 },
                                segIndex, isFirst: segIndex === 0,
                            })
                            surplusHeight -= usedH
                        }
                        newPage()
                        segStart = i
                        segIndex++
                        usedH = 0
                    }
                    usedH += ih
                }

                // 最后一段
                if (usedH > surplusHeight) {
                    newPage()
                    usedH = (segIndex === 0 ? th : 0) +
                        saq.items.slice(segStart).reduce((s, it) => s + saqItemH(it), 0)
                }
                currentSlots.push({
                    questionId: q.id, type: 'SAQ',
                    saqItemRange: { start: segStart, end: saq.items.length - 1 },
                    segIndex, isFirst: segIndex === 0,
                })
                surplusHeight -= usedH
                break
            }

            // ── 语文作文：按行分页 ────────────────────────────────
            case 'CPQ': {
                const cpq = q as CPQQuestion
                const th = titleH(cpq.title)
                const rowH = GRID_H + GAP_H
                let segIndex = 0
                let startRow = 0
                let usedH = th

                for (let r = 0; r < cpq.rows; r++) {
                    if (usedH + rowH > surplusHeight) {
                        currentSlots.push({
                            questionId: q.id, type: 'CPQ',
                            startRow, rowCount: r - startRow,
                            segIndex, isFirst: segIndex === 0,
                        })
                        surplusHeight -= usedH
                        newPage()
                        startRow = r
                        segIndex++
                        usedH = 0
                    }
                    usedH += rowH
                }

                if (usedH > surplusHeight) { newPage(); usedH = 0 }
                currentSlots.push({
                    questionId: q.id, type: 'CPQ',
                    startRow, rowCount: cpq.rows - startRow,
                    segIndex, isFirst: segIndex === 0,
                })
                surplusHeight -= usedH
                break
            }

            // ── 英语作文：按行分页 ────────────────────────────────
            case 'ECPQ': {
                const ecpq = q as ECPQQuestion
                const th = titleH(ecpq.title)
                let segIndex = 0
                let startRow = 0
                let usedH = th

                for (let r = 0; r < ecpq.rows; r++) {
                    if (usedH + ECPQ_LINE_H > surplusHeight) {
                        currentSlots.push({
                            questionId: q.id, type: 'ECPQ',
                            startRow, rowCount: r - startRow,
                            segIndex, isFirst: segIndex === 0,
                        })
                        surplusHeight -= usedH
                        newPage()
                        startRow = r
                        segIndex++
                        usedH = 0
                    }
                    usedH += ECPQ_LINE_H
                }

                if (usedH > surplusHeight) { newPage(); usedH = 0 }
                currentSlots.push({
                    questionId: q.id, type: 'ECPQ',
                    startRow, rowCount: ecpq.rows - startRow,
                    segIndex, isFirst: segIndex === 0,
                })
                surplusHeight -= usedH
                break
            }

            // ── 填空题 ────────────────────────────────────────────
            case 'BFQ': {
                const bfq = q as BFQQuestion
                const th = titleH(bfq.title)
                // 按实际行数计算高度：总空格数 / 每行空格数，每行约 10mm
                const totalBlanks = bfq.items.reduce((s, it) => s + (it.vacate || 1), 0)
                const perRow = bfq.blanksPerRow || 4
                const rows = Math.ceil(totalBlanks / perRow)
                const h = th + rows * 10 + Q_INTERVAL
                if (h > surplusHeight) newPage()
                currentSlots.push({ questionId: q.id, type: 'BFQ', segIndex: 0, isFirst: true })
                surplusHeight -= Math.min(h, surplusHeight)
                break
            }

            // ── 非作答区 ──────────────────────────────────────────
            case 'AUA': {
                const aua = q as AUAQuestion
                const h = aua.areaHeight || 30
                if (h > surplusHeight) newPage()
                currentSlots.push({ questionId: q.id, type: 'AUA', segIndex: 0, isFirst: true })
                surplusHeight -= Math.min(h, surplusHeight)
                break
            }

            default: {
                currentSlots.push({ questionId: q.id, type: q.type, segIndex: 0, isFirst: true })
                surplusHeight -= 20
            }
        }

        // 题目间距
        surplusHeight -= Q_INTERVAL
    }

    // 最后一页
    newPage()

    return pages
}
