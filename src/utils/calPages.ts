/**
 * 全局排版引擎
 * 完全对齐原始工程 calPages.js + CardStyle 常量
 *
 * 核心设计：
 * - 所有尺寸统一用 mm（对齐原始工程）
 * - PageView 使用 mm CSS 单位，与这里的常量直接对应
 * - surplusHeight 跨题目共享，任何题目高度变化都触发重新计算
 */
import { calcOTQLayout } from './otqLayout'
import type { Question, OTQQuestion, SAQQuestion, CPQQuestion, ECPQQuestion, AUAQuestion, BFQQuestion } from '@/types'
import type { OTQPage } from './otqLayout'

// ─── 尺寸常量（mm），完全对齐原始工程 CardStyle ──────────
const PAGE_HEIGHT = 296   // A4 纸张高度（CardStyle.A4Paper.height）
const HEADER_H = 76       // 首页页眉高度（CardStyle.Header_Height_S1）
const PAGE_HEADER_H = 20  // 每页页头（上边距 padding-top）
const FOOTER_H = 25       // 每页页脚高度（CardStyle.Page_Footer_Height）
const Q_INTERVAL = 2      // 题目间距（CardStyle.questionInterval）
const LINE_H = 9          // 行高（CardStyle.Line_Height）
const GRID_H = 8          // 作文格子高
const GAP_H = 1.8         // 作文行间距（CardStyle.Gap_Height）
const ECPQ_LINE_H = 8     // 英语作文行高
const TITLE_LINE_H = 6    // 富文本标题每行高度（估算）

// mm → 屏幕 px（displayDpi=100，对齐原始工程）
export function mmToPx(mm: number): number {
    return Math.floor(mm / 25.4 * 100)
}

// 屏幕 px → mm
export function pxToMm(px: number): number {
    return px * 25.4 / 100
}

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
    bfqRichTextIndex?: number
    bfqRowRange?: { startRow: number; endRow: number; perRow: number }
    bfqLineRange?: { startLine: number; endLine: number }  // 行索引范围，直接从 fullRichTextContent 切片
    segIndex: number
    isFirst: boolean
}

export interface BFQRichTextUpdate {
    questionId: string
    richTextIndex: number
    richText: import('@/types').RichText
}

// ─── 工具函数 ─────────────────────────────────────────────

function titleH(html: string): number {
    if (!html) return TITLE_LINE_H
    const text = html.replace(/<[^>]+>/g, '').trim()
    const lines = Math.max(1, Math.ceil(text.length / 40))
    return lines * TITLE_LINE_H + 1
}

function saqItemH(item: { lines: number; lineHeight: number }): number {
    return TITLE_LINE_H + item.lines * (item.lineHeight || LINE_H) + Q_INTERVAL
}

// ─── 主函数 ───────────────────────────────────────────────

export function calPages(
    questions: Question[],
    pageWidth: number,
    pageHeight: number,
    blockCount: number,
    options: { verticalOTQ?: boolean } = {},
): { pages: PageSlot[]; bfqUpdates: BFQRichTextUpdate[] } {
    const pages: PageSlot[] = []
    const bfqUpdates: BFQRichTextUpdate[] = []

    // 对齐原始工程：
    //   首页可用 = 296 - 76(header) - 20(page_header/padding-top) - 25(footer) = 175mm
    //   后续页可用 = 296 - 20(padding-top) - 25(footer) = 251mm
    const firstPageH = PAGE_HEIGHT - HEADER_H - PAGE_HEADER_H - FOOTER_H  // 175mm
    const fullPageH = PAGE_HEIGHT - PAGE_HEADER_H - FOOTER_H               // 251mm

    let pageKey = 1
    let surplusHeight = firstPageH
    let currentSlots: QuestionSlot[] = []

    function newPage() {
        const colOrder = ((pageKey - 1) % blockCount) + 1
        const pageIndex = Math.ceil(pageKey / blockCount)
        pages.push({
            pageKey, pageIndex, columnOrder: colOrder,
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
                    surplusHeight, th, fullPageH, options.verticalOTQ,
                )
                if (result.pages[0]?.groups.length === 0) {
                    newPage()
                    const r2 = calcOTQLayout(
                        otq.items, otq.groupSize, pageWidth,
                        surplusHeight, th, fullPageH, options.verticalOTQ,
                    )
                    r2.pages.forEach((p2, i2) => {
                        if (i2 > 0) newPage()
                        currentSlots.push({ questionId: q.id, type: 'OTQ', otqPage: p2, segIndex: i2, isFirst: i2 === 0 })
                    })
                    surplusHeight = r2.remainH
                } else {
                    result.pages.forEach((page, idx) => {
                        if (idx > 0) newPage()
                        currentSlots.push({ questionId: q.id, type: 'OTQ', otqPage: page, segIndex: idx, isFirst: idx === 0 })
                    })
                    surplusHeight = result.remainH
                }
                break
            }

            // ── 解答题 ────────────────────────────────────────────
            case 'SAQ': {
                const saq = q as SAQQuestion
                const th = titleH(saq.title)
                let segIndex = 0, segStart = 0
                let usedH = th
                for (let i = 0; i < saq.items.length; i++) {
                    const ih = saqItemH(saq.items[i])
                    if (usedH + ih > surplusHeight) {
                        if (i > segStart) {
                            currentSlots.push({ questionId: q.id, type: 'SAQ', saqItemRange: { start: segStart, end: i - 1 }, segIndex, isFirst: segIndex === 0 })
                            surplusHeight -= usedH
                        }
                        newPage(); segStart = i; segIndex++; usedH = 0
                    }
                    usedH += ih
                }
                if (usedH > surplusHeight) { newPage(); usedH = (segIndex === 0 ? th : 0) + saq.items.slice(segStart).reduce((s, it) => s + saqItemH(it), 0) }
                currentSlots.push({ questionId: q.id, type: 'SAQ', saqItemRange: { start: segStart, end: saq.items.length - 1 }, segIndex, isFirst: segIndex === 0 })
                surplusHeight -= usedH
                break
            }

            // ── 语文作文 ──────────────────────────────────────────
            case 'CPQ': {
                const cpq = q as CPQQuestion
                const th = titleH(cpq.title)
                const rowH = GRID_H + GAP_H
                let segIndex = 0, startRow = 0, usedH = th
                for (let r = 0; r < cpq.rows; r++) {
                    if (usedH + rowH > surplusHeight) {
                        currentSlots.push({ questionId: q.id, type: 'CPQ', startRow, rowCount: r - startRow, segIndex, isFirst: segIndex === 0 })
                        surplusHeight -= usedH; newPage(); startRow = r; segIndex++; usedH = 0
                    }
                    usedH += rowH
                }
                if (usedH > surplusHeight) { newPage(); usedH = 0 }
                currentSlots.push({ questionId: q.id, type: 'CPQ', startRow, rowCount: cpq.rows - startRow, segIndex, isFirst: segIndex === 0 })
                surplusHeight -= usedH
                break
            }

            // ── 英语作文 ──────────────────────────────────────────
            case 'ECPQ': {
                const ecpq = q as ECPQQuestion
                const th = titleH(ecpq.title)
                let segIndex = 0, startRow = 0, usedH = th
                for (let r = 0; r < ecpq.rows; r++) {
                    if (usedH + ECPQ_LINE_H > surplusHeight) {
                        currentSlots.push({ questionId: q.id, type: 'ECPQ', startRow, rowCount: r - startRow, segIndex, isFirst: segIndex === 0 })
                        surplusHeight -= usedH; newPage(); startRow = r; segIndex++; usedH = 0
                    }
                    usedH += ECPQ_LINE_H
                }
                if (usedH > surplusHeight) { newPage(); usedH = 0 }
                currentSlots.push({ questionId: q.id, type: 'ECPQ', startRow, rowCount: ecpq.rows - startRow, segIndex, isFirst: segIndex === 0 })
                surplusHeight -= usedH
                break
            }

            // ── 填空题 ────────────────────────────────────────────
            case 'BFQ': {
                const bfq = q as BFQQuestion
                const th = titleH(bfq.title)
                const PADDING_TOP = 2

                // 用 richText[0].fullRichTextContent（完整行数组）切割
                // fullRichTextContent 由 BFQModal 确认或 blur 时合并所有片段写入
                const allSegments = bfq.richText || []
                const mergedLines = allSegments[0]?.fullRichTextContent ?? allSegments[0]?.richTextContent ?? []

                if (!mergedLines.length) {
                    // 无行结构：按估算行数分页，优先用实测行高
                    const measuredH = bfq.richText?.[0]?.height
                    const totalBlanks = bfq.items.reduce((s, it) => s + (it.vacate || 1), 0)
                    const perRow = bfq.blanksPerRow || 4
                    const totalRows = Math.ceil(totalBlanks / perRow)
                    const rowH = measuredH && totalRows > 0 ? measuredH / totalRows : LINE_H

                    let segIndex = 0, segStartRow = 0
                    let usedH = th + PADDING_TOP
                    if (usedH + rowH > surplusHeight) { newPage(); usedH = PADDING_TOP }

                    for (let r = 0; r < totalRows; r++) {
                        if (usedH + rowH > surplusHeight && r > segStartRow) {
                            currentSlots.push({ questionId: q.id, type: 'BFQ', bfqRichTextIndex: segIndex, bfqRowRange: { startRow: segStartRow, endRow: r - 1, perRow }, segIndex, isFirst: segIndex === 0 })
                            surplusHeight -= usedH; newPage(); segStartRow = r; segIndex++; usedH = PADDING_TOP
                        }
                        usedH += rowH
                    }
                    if (usedH > surplusHeight) { newPage(); usedH = PADDING_TOP + (totalRows - segStartRow) * rowH }
                    currentSlots.push({ questionId: q.id, type: 'BFQ', bfqRichTextIndex: segIndex, bfqRowRange: { startRow: segStartRow, endRow: totalRows - 1, perRow }, segIndex, isFirst: segIndex === 0 })
                    surplusHeight -= usedH
                    break
                }

                // 有行结构：用合并后的完整行数组逐行切割
                // slot 里存行索引范围，BFQItem 直接从 fullRichTextContent 切片渲染
                // 不写 bfqUpdates，彻底消除写回循环
                let segIndex = 0, segStart = 0
                let usedH = th + PADDING_TOP
                if (usedH + (mergedLines[0]?.pHeight ?? LINE_H) > surplusHeight) { newPage(); usedH = PADDING_TOP }

                for (let i = 0; i < mergedLines.length; i++) {
                    const lineH = mergedLines[i].pHeight ?? LINE_H
                    if (usedH + lineH > surplusHeight && i > segStart) {
                        currentSlots.push({
                            questionId: q.id, type: 'BFQ',
                            bfqRichTextIndex: segIndex,
                            bfqLineRange: { startLine: segStart, endLine: i - 1 },
                            segIndex, isFirst: segIndex === 0
                        })
                        surplusHeight -= usedH; newPage(); segStart = i; segIndex++; usedH = PADDING_TOP
                    }
                    usedH += lineH
                }
                // 最后一段：如果放不下则换页，然后推入 slot
                if (usedH > surplusHeight) {
                    newPage()
                    segIndex++
                    usedH = PADDING_TOP + mergedLines.slice(segStart).reduce((s, l) => s + (l.pHeight ?? LINE_H), 0)
                }
                currentSlots.push({
                    questionId: q.id, type: 'BFQ',
                    bfqRichTextIndex: segIndex,
                    bfqLineRange: { startLine: segStart, endLine: mergedLines.length - 1 },
                    segIndex, isFirst: segIndex === 0
                })
                surplusHeight -= usedH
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

        surplusHeight -= Q_INTERVAL
    }

    newPage()
    return { pages, bfqUpdates }
}
