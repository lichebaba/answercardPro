// 简单的 nanoid 实现，避免额外依赖
export function nanoid(size = 10): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    return Array.from({ length: size }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}
