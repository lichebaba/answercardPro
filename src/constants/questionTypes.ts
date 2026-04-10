// 题目类型
export const QuestionType = {
    Objective_Question: 'OTQ',           // 客观题
    Blank_Filling_Question: 'BFQ',       // 填空题
    Short_Answer_Question: 'SAQ',        // 解答题
    Composition_Question: 'CPQ',         // 语文作文
    English_Composition_Question: 'ECPQ',// 英语作文
    Optional_Question: 'OPQ',            // 选做题
    Area_Unanswer: 'AUA',               // 非作答区
} as const

export type QuestionTypeValue = typeof QuestionType[keyof typeof QuestionType]

// 客观题子类型
export const OTQType = {
    Pan_Duan: 0,  // 判断题
    Dan_Xuan: 1,  // 单选题
    Duo_Xuan: 2,  // 多选题
} as const

// 操作类型
export const OptionType = {
    Add: 'Add',
    Edit: 'Edit',
    Delete: 'Delete',
    DeleteItem: 'DeleteItem',
    EditItem: 'EditItem',
    AddPartition: 'AddPartition',
    ResetPartition: 'ResetPartition',
} as const
