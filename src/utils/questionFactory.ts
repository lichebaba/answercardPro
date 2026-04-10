import { nanoid } from './nanoid'
import { QuestionType, OTQType } from '@/constants/questionTypes'
import type { Question, OTQQuestion, BFQQuestion, SAQQuestion, CPQQuestion, ECPQQuestion, OPQQuestion, AUAQuestion } from '@/types'

function baseQuestion(type: string, index: number) {
    return { id: nanoid(), type, index, title: '', richText: [], totalScore: 0 }
}

export function createOTQ(index: number, data: Partial<OTQQuestion> = {}): OTQQuestion {
    const count = data.count || 5
    const optionCount = data.optionCount || 4
    const startNum = data.startNum || 1
    const score = data.score || 3
    const otqType = data.otqType ?? OTQType.Dan_Xuan

    const items = Array.from({ length: count }, (_, i) => ({
        qNum: startNum + i,
        opCount: otqType === OTQType.Pan_Duan ? 2 : optionCount,
        type: otqType,
        score,
    }))

    return {
        ...baseQuestion(QuestionType.Objective_Question, index),
        otqType,
        startNum,
        count,
        optionCount,
        groupSize: data.groupSize || 5,
        items,
        totalScore: count * score,
        ...data,
    } as OTQQuestion
}

export function createBFQ(index: number, data: Partial<BFQQuestion> = {}): BFQQuestion {
    const count = data.count || 5
    const vacate = data.vacate || 1
    const score = data.score || 2
    const startNum = data.startNum || 1

    const items = Array.from({ length: count }, (_, i) => ({
        qNum: startNum + i,
        vacate,
        score,
    }))

    return {
        ...baseQuestion(QuestionType.Blank_Filling_Question, index),
        startNum,
        count,
        vacate,
        blanksPerRow: data.blanksPerRow || 4,
        bfqType: data.bfqType || 1,
        items,
        totalScore: count * vacate * score,
        ...data,
    } as BFQQuestion
}

export function createSAQ(index: number, data: Partial<SAQQuestion> = {}): SAQQuestion {
    const count = data.count || 1
    const score = data.score || 10
    const startNum = data.startNum || 1

    const items = Array.from({ length: count }, (_, i) => ({
        qNum: startNum + i,
        lines: data.lines || 8,
        lineHeight: data.lineHeight || 9,
        score,
        showLine: 1 as const,
    }))

    return {
        ...baseQuestion(QuestionType.Short_Answer_Question, index),
        startNum,
        count,
        items,
        totalScore: count * score,
        ...data,
    } as SAQQuestion
}

export function createCPQ(index: number, data: Partial<CPQQuestion> = {}): CPQQuestion {
    return {
        ...baseQuestion(QuestionType.Composition_Question, index),
        rows: data.rows || 20,
        cols: data.cols || 20,
        score: data.score || 50,
        totalScore: data.score || 50,
        ...data,
    } as CPQQuestion
}

export function createECPQ(index: number, data: Partial<ECPQQuestion> = {}): ECPQQuestion {
    return {
        ...baseQuestion(QuestionType.English_Composition_Question, index),
        rows: data.rows || 15,
        score: data.score || 25,
        totalScore: data.score || 25,
        ...data,
    } as ECPQQuestion
}

export function createOPQ(index: number, data: Partial<OPQQuestion> = {}): OPQQuestion {
    return {
        ...baseQuestion(QuestionType.Optional_Question, index),
        score: data.score || 10,
        totalScore: data.score || 10,
        ...data,
    } as OPQQuestion
}

export function createAUA(index: number, data: Partial<AUAQuestion> = {}): AUAQuestion {
    return {
        ...baseQuestion(QuestionType.Area_Unanswer, index),
        height: data.height || 30,
        totalScore: 0,
        ...data,
    } as AUAQuestion
}
