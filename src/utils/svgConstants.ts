/**
 * SVG 渲染常量，对齐原始工程 headerSettings.js
 * 所有尺寸单位：mm
 */

// mm → px 转换（96dpi 屏幕显示）
const DPI = 96
const MM_PER_INCH = 25.4
export function mm(v: number): number {
    return (v / MM_PER_INCH) * DPI
}

// A4 纸张
export const A4 = {
    width: 210,
    height: 297,
    marginLeft: 15,
    marginRight: 15,
    marginTop: 10,
    marginBottom: 10,
}

// 客观题 OMR 格子尺寸（对齐 choiceQuesSetting）
export const OTQ = {
    gridW: 7,          // 每格宽 mm
    gridH: 5,          // 每格高 mm
    ormW: 4,           // OMR 圆圈宽
    ormH: 2.5,         // OMR 圆圈高
    paddingTop: 3,     // 题目区上边距
    paddingBottom: 2.5,
    paddingLeft: 2,    // 题号左边距
    frameOffset: 8.5,  // 外框偏移
    titleOffset: 8,    // 标题偏移
    CHOICE: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'],
    JUDGE: ['T', 'F'],
}

// 解答题
export const SAQ = {
    lineHeight: 9,     // 默认行高 mm
    borderWidth: 0.3,
}

// 作文格子
export const WRITING = {
    cellW: 8,
    cellH: 8,
    gapH: 1,
}

// 英语作文行高
export const ECPQ = {
    lineHeight: 8,
}

// 页面边框
export const PAGE = {
    borderWidth: 0.3,
    headerHeight: 76,   // 页眉高度
    footerHeight: 25,
    pageHeaderH: 20,
}
