/**
 * 客观题 SVG 布局计算
 * 对齐原始工程 otqCalc.js 的核心逻辑
 * 单位：mm
 */
import { OTQ } from './svgConstants'
import type { OTQItem } from '@/types'

export interface OTQGroup {
    items: OTQItem[]
    x: number   // 组起始 x (mm)
    y: number   // 组起始 y (mm)
}

export interface OTQPage {
    groups: OTQGroup[]
    height: number  // 本页客观题总高度 (mm)
}

/**
 * 计算单列（一组）的宽度
 * 宽 = (选项数+1) × gridW，+1 是题号列
 */
function colWidth(opCount: number): number {
    return (opCount + 1) * OTQ.gridW
}

/**
 * 计算一组的高度 = groupSize × gridH
 */
function colHeight(groupSize: number): number {
    return groupSize * OTQ.gridH
}

/**
 * 将所有题目按 groupSize 分组，计算每组在页面上的 x/y 坐标
 * 超出页面宽度换行，超出页面高度分页
 *
 * @param items      所有题目
 * @param groupSize  每组题数
 * @param pageWidth  可用宽度 mm（已减去左右边距）
 * @param pageHeight 可用高度 mm（已减去页眉页脚）
 * @param titleH     标题富文本高度 mm
 */
export function calcOTQLayout(
    items: OTQItem[],
    groupSize: number,
    pageWidth: number,
    pageHeight: number,
    titleH: number,
): OTQPage[] {
    const pages: OTQPage[] = []
    let currentGroups: OTQGroup[] = []

    // 当前行/页状态
    let curX = 0
    let curY = titleH + OTQ.paddingTop
    let rowH = 0                          // 当前行最大高度
    let remainH = pageHeight - curY       // 当前页剩余高度

    // 按 groupSize 切组
    const groups: OTQItem[][] = []
    for (let i = 0; i < items.length; i += groupSize) {
        groups.push(items.slice(i, i + groupSize))
    }

    for (const group of groups) {
        const maxOp = Math.max(...group.map(it => it.opCount))
        const gW = colWidth(maxOp)
        const gH = colHeight(group.length)

        // 当前行放不下 → 换行
        if (curX + gW > pageWidth && curX > 0) {
            curY += rowH + OTQ.gridH   // 行间距一个 gridH
            curX = 0
            remainH -= rowH + OTQ.gridH
            rowH = 0
        }

        // 当前页放不下 → 分页
        if (remainH < gH + OTQ.paddingBottom) {
            // 保存当前页
            pages.push({ groups: currentGroups, height: curY + rowH + OTQ.paddingBottom })
            currentGroups = []
            curX = 0
            curY = OTQ.paddingTop
            rowH = 0
            remainH = pageHeight - OTQ.paddingTop
        }

        currentGroups.push({ items: group, x: curX, y: curY })
        curX += gW
        if (gH > rowH) rowH = gH
    }

    // 最后一页
    if (currentGroups.length > 0 || pages.length === 0) {
        pages.push({ groups: currentGroups, height: curY + rowH + OTQ.paddingBottom })
    }

    return pages
}
