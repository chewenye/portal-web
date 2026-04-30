// 树形结构工具函数

/**
 * 树节点基础接口
 */
interface TreeNode {
  id: string | number
  parentId?: string | number | null
  children?: TreeNode[]
}

/**
 * 扁平数组转树形结构
 */
export function arrayToTree<T extends TreeNode>(
  items: T[],
  parentId: string | number | null = null,
): T[] {
  return items
    .filter((item) => item.parentId === parentId)
    .map((item) => ({
      ...item,
      children: arrayToTree(items, item.id),
    }))
}

/**
 * 树形结构转扁平数组
 */
export function treeToArray<T extends TreeNode>(tree: T[]): T[] {
  const result: T[] = []

  const traverse = (nodes: T[]) => {
    nodes.forEach((node) => {
      const { children, ...rest } = node as any
      result.push(rest as T)
      if (children?.length) {
        traverse(children)
      }
    })
  }

  traverse(tree)
  return result
}

/**
 * 深度优先遍历
 */
export function traverseTree<T extends TreeNode>(
  tree: T[],
  callback: (node: T, depth: number, parent: T | null) => boolean | void,
  depth = 0,
  parent: T | null = null,
): void {
  tree.forEach((node) => {
    const shouldStop = callback(node, depth, parent)
    if (shouldStop !== true && node.children?.length) {
      traverseTree(node.children as T[], callback, depth + 1, node)
    }
  })
}

/**
 * 广度优先遍历
 */
export function traverseTreeBFS<T extends TreeNode>(
  tree: T[],
  callback: (node: T, depth: number) => boolean | void,
): void {
  const queue: { node: T; depth: number }[] = tree.map((node) => ({ node, depth: 0 }))

  while (queue.length) {
    const { node, depth } = queue.shift()!
    const shouldStop = callback(node, depth)
    if (shouldStop !== true && node.children?.length) {
      node.children.forEach((child) => {
        queue.push({ node: child as T, depth: depth + 1 })
      })
    }
  }
}

/**
 * 查找树节点
 */
export function findTreeNode<T extends TreeNode>(
  tree: T[],
  predicate: (node: T) => boolean,
): T | null {
  for (const node of tree) {
    if (predicate(node)) {
      return node
    }
    if (node.children?.length) {
      const found = findTreeNode(node.children as T[], predicate)
      if (found) return found
    }
  }
  return null
}

/**
 * 过滤树节点
 */
export function filterTree<T extends TreeNode>(
  tree: T[],
  predicate: (node: T) => boolean,
): T[] {
  return tree
    .filter((node) => predicate(node))
    .map((node) => ({
      ...node,
      children: node.children ? filterTree(node.children as T[], predicate) : [],
    }))
}

/**
 * 映射树节点
 */
export function mapTree<T extends TreeNode, R extends TreeNode>(
  tree: T[],
  mapper: (node: T) => R,
): R[] {
  return tree.map((node) => {
    const mapped = mapper(node)
    if (node.children?.length) {
      mapped.children = mapTree(node.children as T[], mapper)
    }
    return mapped
  })
}

/**
 * 获取树深度
 */
export function getTreeDepth<T extends TreeNode>(tree: T[]): number {
  if (!tree.length) return 0
  return 1 + Math.max(...tree.map((node) => getTreeDepth(node.children as T[]) || 0))
}

/**
 * 获取所有叶子节点
 */
export function getLeafNodes<T extends TreeNode>(tree: T[]): T[] {
  const leaves: T[] = []

  traverseTree(tree, (node) => {
    if (!node.children?.length) {
      leaves.push(node)
    }
  })

  return leaves
}

/**
 * 获取节点路径
 */
export function getTreeNodePath<T extends TreeNode>(
  tree: T[],
  targetId: string | number,
  idKey: keyof T = 'id',
): T[] {
  const path: T[] = []

  const find = (nodes: T[], target: string | number): boolean => {
    for (const node of nodes) {
      if ((node as any)[idKey] === target) {
        path.push(node)
        return true
      }
      if (node.children?.length && find(node.children as T[], target)) {
        path.unshift(node)
        return true
      }
    }
    return false
  }

  find(tree, targetId)
  return path
}
