/**
 * 客观题 SVG 布局计算
 * 对齐原始工程 otqCalc.js，支持横向/竖向两种排列模式
 * 单位：mm
 */
import { OTQ } from './svgConstants'
import type { OTQItem } from '@/types'

export interface OTQGroup {
    items: OTQItem[]
    x: number
    y: number
}

export interface OTQPage {
    groups: OTQGroup[]
    height: number
    titleH: number
    vertical: boolean   // 是否竖向排列
}

export interface OTQLayoutResult {
    pages: OTQPage[]
    remainH: number
}

const GRID_W = OTQ.gridW
const GRID_H = OTQ.gridH
const PAD_TOP = OTQ.paddingTop
const PAD_BOT = OTQ.paddingBottom
const ROW_GAP = GRID_H * 2

/**
 * 横向：列宽 = (选项数+1)×gridW，列高 = groupSize×gridH
 * 竖向：列宽 = groupSize×gridW，列高 = (选项数+1)×gridH
 */
function colDim(maxOp: number, groupLen: number, vertical: boolean) {
    if (vertical) {
        return { w: groupLen * GRID_W, h: (maxOp + 1) * GRID_H }
    }
    return { w: (maxOp + 1) * GRID_W, h: groupLen * GRID_H }
}

export function calcOTQLayout(
    items: OTQItem[],
    groupSize: number,
    pageWidth: number,
    surplusH: number,
    titleH: number,
    fullPageH: number,
    vertical = false,
): OTQLayoutResult {
    const pages: OTQPage[] = []
    let currentGroups: OTQGroup[] = []

    let remainH = surplusH - titleH - PAD_TOP
    let curX = 0
    let curY = titleH + PAD_TOP
    let rowH = 0
    let isFirstPage = true

    const groups: OTQItem[][] = []
    for (let i = 0; i < items.length; i += groupSize) {
        groups.push(items.slice(i, i + groupSize))
    }

    for (let gi = 0; gi < groups.length; gi++) {
        const group = groups[gi]
        const maxOp = Math.max(...group.map(it => it.opCount))
        const { w: gW, h: gH } = colDim(maxOp, group.length, vertical)

        // 当前行放不下 → 换行
        if (curX + gW > pageWidth && curX > 0) {
            curY += rowH + ROW_GAP
            remainH -= rowH + ROW_GAP
            curX = 0
            rowH = 0
        }

        // 当前页放不下 → 分页
        if (remainH < gH + PAD_BOT) {
            if (gi === 0) {
                pages.push({ groups: [], height: 0, titleH: isFirstPage ? titleH : 0, vertical })
                isFirstPage = false
                remainH = fullPageH - PAD_TOP
                curX = 0; curY = PAD_TOP; rowH = 0
                gi--
                continue
            }
            const pageH = curY + rowH + PAD_BOT
            pages.push({ groups: currentGroups, height: pageH, titleH: isFirstPage ? titleH : 0, vertical })
            currentGroups = []
            isFirstPage = false
            remainH = fullPageH - PAD_TOP
            curX = 0; curY = PAD_TOP; rowH = 0
        }

        currentGroups.push({ items: group, x: curX, y: curY })
        curX += gW
        if (gH > rowH) rowH = gH
    }

    const lastPageH = curY + rowH + PAD_BOT
    pages.push({ groups: currentGroups, height: lastPageH, titleH: isFirstPage ? titleH : 0, vertical })
    remainH -= rowH + PAD_BOT

    return { pages, remainH }
}
