import type { QuestionTypeValue } from '@/constants/questionTypes'
import type { PageSizeValue } from '@/constants/cardStyle'

// ─── 富文本 ───────────────────────────────────────────────
export interface RichTextLine {
    content: string   // 行 HTML
    pHeight: number   // 行高 mm（对齐原始工程 pHeight）
}

export interface RichText {
    key: string
    content: string
    height: number
    richTextContent?: RichTextLine[]
    fullRichTextContent?: RichTextLine[]  // 完整行数组（仅 richText[0] 使用），供 calPages 切割
    avgLineH?: number
}

// ─── 页面配置 ─────────────────────────────────────────────
export interface PageConfig {
    pageSize: PageSizeValue        // 'A3' | 'A4'
    blockCount: 1 | 2 | 3         // 栏数
    isScorePoint: 0 | 1 | 2       // 0=线上阅卷 1=打分框 2=手写
    isSecret: 0 | 1               // 密封线
    printType: 1 | 2              // 1=单面 2=双面（密封线时有效）
    isBlock: 0 | 1                // 是否显示页面边框
    isPageQRcode: 0 | 1           // 每页二维码
    eachMark: 0 | 1               // 填空题每空打分
    isPartition: 0 | 1            // 分区答题卡
    isRedCard: 0 | 1              // 红色答题卡
    arrayType_OTQ: 0 | 1          // 客观题竖向排列
    regularMark: 0 | 1            // 打分规范标记
    isShowTitle: 0 | 1            // 显示题目标题
    isCode: 0 | 1                 // 显示二维码
    isAbPaper: 0 | 1              // AB卷（从 header 移入，属于页面级配置）
    // 计算后的页面尺寸（mm），由 getPageSize 自动填充
    pageWidth: number
    pageHeight: number
    marginLeft: number
    marginRight: number
    marginMiddle?: number
}

// ─── 学生信息字段 ID ──────────────────────────────────────
// 1=考号 2=姓名 3=学校 4=班级 5=考场 6=座号 7=任课老师
export type StudentInfoId = 1 | 2 | 3 | 4 | 5 | 6 | 7

// ─── 页眉配置 ─────────────────────────────────────────────
export interface CardHeader {
    title: string                        // 答题卡标题（可富文本）
    schNumCount: number                  // 考号位数
    schNumType: 1 | 2 | 3               // 1=填涂区 2=条形码 3=手写
    isNoteExist: 0 | 1                   // 显示注意事项
    isCustomHeader: 0 | 1               // 自定义页眉
    isPaperKaohao: 0 | 1                // 每页填写考号
    headerTitle: Array<{ text: string }> // 注意事项条目
    studentInfos: StudentInfoId[]        // 显示的学生信息字段（有序）
}

// ─── 题目基类 ─────────────────────────────────────────────
export interface BaseQuestion {
    id: string
    type: QuestionTypeValue
    index: number                  // 在题目列表中的顺序（0-based）
    title: string                  // 题目标题富文本 HTML
    richText: RichText[]           // 题目内容富文本块列表
    totalScore: number             // 该题总分（对应接口 score 字段）
    score?: number                 // 兼容接口原始字段
    isShowScore?: boolean          // 是否显示分数
    questionInfo?: any[]           // 题目信息（排版用）
}

// ─── 客观题 ───────────────────────────────────────────────
export interface OTQItem {
    qNum: number       // 题号
    opCount: number    // 选项数
    type: number       // OTQType: 0=判断 1=单选 2=多选
    score: number      // 每题分值
    shaoXuan?: number  // 少选得分（多选题）
}
export interface OTQQuestion extends BaseQuestion {
    type: 'OTQ'
    otqType: number
    startNum: number
    count: number
    optionCount: number
    groupSize: number
    items: OTQItem[]
    // 弹窗表单字段直接存储，修改时原样回显
    sectionLabel: string
    questionName: string
    segments: Array<{ from: number; to: number; score: number; opCount: number }>
}

// ─── 填空题 ───────────────────────────────────────────────
export interface BFQItem {
    qNum: number
    vacate: number      // 该题空格数
    score: number       // 每空分值
    richText?: string   // 该题富文本内容（小题题干）
}
export interface BFQQuestion extends BaseQuestion {
    type: 'BFQ'
    startNum: number
    count: number
    bfqType: 1 | 2      // 1=短填空 2=长填空
    blanksPerRow: number // 每行展示空数
    showScore: boolean   // 小题显示分数
    isAddition: boolean  // 附加题
    sectionLabel: string
    questionName: string
    segments: Array<{ from: number; to: number; score: number; vacate: number }>
    items: BFQItem[]
}

// ─── 解答题 ───────────────────────────────────────────────
export interface SAQItem {
    qNum: number
    lines: number       // 答题行数
    lineHeight: number  // 行高 mm
    score: number
    showLine: 0 | 1     // 是否显示横线
}
export interface SAQQuestion extends BaseQuestion {
    type: 'SAQ'
    startNum: number
    count: number
    items: SAQItem[]
}

// ─── 语文作文 ─────────────────────────────────────────────
export interface CPQQuestion extends BaseQuestion {
    type: 'CPQ'
    rows: number   // 行数
    cols: number   // 列数（格子数）
    score: number
}

// ─── 英语作文 ─────────────────────────────────────────────
export interface ECPQQuestion extends BaseQuestion {
    type: 'ECPQ'
    rows: number   // 行数
    score: number
}

// ─── 选做题 ───────────────────────────────────────────────
export interface OPQQuestion extends BaseQuestion {
    type: 'OPQ'
    score: number
}

// ─── 非作答区 ─────────────────────────────────────────────
export interface AUAQuestion extends BaseQuestion {
    type: 'AUA'
    areaHeight: number  // 区域高度 mm（避免与 BaseQuestion 混淆）
}

export type Question =
    | OTQQuestion
    | BFQQuestion
    | SAQQuestion
    | CPQQuestion
    | ECPQQuestion
    | OPQQuestion
    | AUAQuestion

// ─── 分区 ─────────────────────────────────────────────────
export interface Partition {
    id: string
    title: string
    startIndex: number  // 分区起始题目 index
    endIndex: number    // 分区结束题目 index
}

// ─── 完整答题卡数据（用于保存/加载） ─────────────────────
export interface AnswerSheetData {
    id: string | null
    _id?: string           // 接口返回的原始 ID 字段
    pageConfig: PageConfig
    header: CardHeader
    questions: Question[]
    partitions: Partition[]
}

// ─── 接口原始数据格式（用于 loadFromApi 适配） ────────────
export interface ApiAnswerSheetData {
    _id?: string
    id?: string
    pageConfig: Partial<PageConfig>
    header: Partial<CardHeader>
    questions: any[]       // 接口返回的原始题目数组（字段可能不完全一致）
    partitions?: any[]
    zujuan?: string
    idToQr?: any
}
