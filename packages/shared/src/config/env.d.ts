/**
 * 环境变量模块类型声明
 */

export function loadEnv(): void
export function getEnv(key: string): string | undefined
export function requireEnv(key: string): string
export function requireBoolEnv(key: string): boolean
export function requireNumberEnv(key: string): number
