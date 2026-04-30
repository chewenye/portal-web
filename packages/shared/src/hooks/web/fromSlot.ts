/**
 * 桥接 Ant Design Vue bodyCell slot 的 Record<string, unknown> 为具体类型
 *
 * 用法: const handleView = fromSlot<UserItem>((record) => { ... })
 */
export function fromSlot<T>(fn: (record: T) => void) {
  return (record: Record<string, unknown>) => fn(record as T)
}
