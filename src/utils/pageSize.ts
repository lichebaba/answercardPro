import { CardStyle } from '@/constants/cardStyle'
import type { PageConfig } from '@/types'

/**
 * 根据纸张大小、栏数、密封线计算页面尺寸
 */
export function getPageSize(pageSize: string, blockCount: number, isSecret: number): Partial<PageConfig> {
    if (pageSize === 'A4') {
        const pageWidth = isSecret === 1
            ? CardStyle.A4Paper.width - CardStyle.SecretWidth - CardStyle.A4Paper.marginLeft - CardStyle.A4Paper.marginRight
            : CardStyle.A4Paper.width - CardStyle.A4Paper.marginLeft - CardStyle.A4Paper.marginRight
        return {
            pageWidth,
            pageHeight: CardStyle.A4Paper.height,
            marginLeft: CardStyle.A4Paper.marginLeft,
            marginRight: CardStyle.A4Paper.marginRight,
        }
    }

    // A3
    const totalWidth = isSecret === 1
        ? CardStyle.A3Paper.width - CardStyle.SecretWidth
        : CardStyle.A3Paper.width

    const ml = blockCount === 3 ? CardStyle.A3Paper.c3_marginLeft : CardStyle.A3Paper.c2_marginLeft
    const mr = blockCount === 3 ? CardStyle.A3Paper.c3_marginRight : CardStyle.A3Paper.c2_marginRight
    const mm = blockCount === 3 ? CardStyle.A3Paper.c3_marginMiddle : CardStyle.A3Paper.c2_marginMiddle
    const totalMiddle = (blockCount - 1) * mm

    return {
        pageWidth: (totalWidth - ml - mr - totalMiddle) / blockCount,
        pageHeight: CardStyle.A3Paper.height,
        marginLeft: ml,
        marginRight: mr,
        marginMiddle: mm,
    }
}

/**
 * mm 转 px（用于屏幕显示，96dpi）
 */
export function mmToPx(mm: number, dpi = 96): number {
    return (mm / 25.4) * dpi
}

/**
 * px 转 mm
 */
export function pxToMm(px: number, dpi = 96): number {
    return (px / dpi) * 25.4
}
