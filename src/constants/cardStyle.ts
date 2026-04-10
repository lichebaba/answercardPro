// 字号 → mm 映射
const Word_Size: Record<string, number> = {
    '三号': 5.64, '小三': 5.29, '四号': 4.94, '小四': 4.23,
    '五号': 3.70, '小五': 3.18, '六号': 2.65, '小六': 2.29,
    '七号': 1.94, '八号': 1.76,
}

export const CardStyle = {
    A4Paper: { width: 210, height: 296, margin: 10, padding: 5, marginLeft: 15, marginRight: 15 },
    A3Paper: {
        width: 420, height: 296,
        c2_marginLeft: 15, c2_marginRight: 15, c2_marginMiddle: 12,
        c3_marginLeft: 15, c3_marginRight: 15, c3_marginMiddle: 12,
    },
    Word_Size,
    Header_Height_S1: 76,
    Header_Height_S2: 90,
    Page_Header_Height: 20,
    Page_Footer_Height: 25,
    Page_Footer_Height_First: 25,
    Page_Footer_Height_ELSE: 15,
    Border_Width: 0.3,
    Line_Height: 9,
    Grid_Width: 8,
    Grid_Height: 8,
    Gap_Height: 1.8,
    dpi: 200,
    displayDpi: 100,
    SecretWidth: 22,
    PageBlockInterval: 2,
    questionInterval: 2,
    partitionTitleHeight: 12,
    partitionPaddingTop: 4,
    partitionPaddingBottom: 2,
    questionInfoPaddingLeft: 5,
    titleGap: 2,
}

// 纸张类型
export const PageSize = {
    A4: 'A4',
    A3: 'A3',
} as const

export type PageSizeValue = typeof PageSize[keyof typeof PageSize]
