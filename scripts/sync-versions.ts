/**
 * 版本同步脚本
 * 检查 pnpm-workspace.yaml catalogs 与 config/shared-dependencies.ts 版本一致性
 *
 * @file scripts/sync-versions.ts
 */

import { readFileSync } from 'fs'
import { resolve } from 'path'

// 从 @portal-web/shared/config 读取版本
const sharedDepsPath = resolve(__dirname, '../packages/shared/src/config/shared-dependencies.ts')
const sharedDepsContent = readFileSync(sharedDepsPath, 'utf-8')

// 提取版本常量
const VERSIONS: Record<string, string> = {}

// 解析版本常量
const versionRegex = /const\s+(\w+_VERSION)\s*=\s*['"]([^'"]+)['"]/g
let match
while ((match = versionRegex.exec(sharedDepsContent)) !== null) {
  const varName = match[1].replace('_VERSION', '').toLowerCase()
  VERSIONS[varName] = match[2]
}

interface CatalogInfo {
  [category: string]: {
    [packageName: string]: string
  }
}

// 解析 pnpm-workspace.yaml 中的 catalogs
function parseCatalogs(yamlContent: string): CatalogInfo {
  const catalogs: CatalogInfo = {}
  let currentCategory = ''
  let inCatalogs = false

  const lines = yamlContent.split('\n')

  for (const line of lines) {
    // 检测 catalogs 块开始
    if (line.trim() === 'catalogs:') {
      inCatalogs = true
      continue
    }

    // 检测顶层缩进变化（离开 catalogs 块）
    if (inCatalogs && line.length > 0 && !line.startsWith(' ') && !line.startsWith('\t')) {
      break
    }

    if (!inCatalogs) continue

    // 检测分类（如 vue:, ui:）
    const categoryMatch = line.match(/^ {2}(\w+):$/)
    if (categoryMatch) {
      currentCategory = categoryMatch[1]
      catalogs[currentCategory] = {}
      continue
    }

    // 解析包版本
    const packageMatch = line.match(/^ {4}([\w@/-]+):\s*['"]?([^'"\n]+)['"]?$/)
    if (packageMatch && currentCategory) {
      const [, packageName, version] = packageMatch
      catalogs[currentCategory][packageName] = version.trim()
    }
  }

  return catalogs
}

// 从 catalogs 中查找包版本
function findPackageVersion(catalogs: CatalogInfo, packageName: string): string | null {
  for (const category of Object.values(catalogs)) {
    if (category[packageName]) {
      return category[packageName]
    }
  }
  return null
}

// 版本名称映射
const versionNameMap: Record<string, string> = {
  vue: 'vue',
  'vue-router': 'vue_router',
  pinia: 'pinia',
  'vue-i18n': 'vue_i18n',
  'ant-design-vue': 'ant_design_vue',
  axios: 'axios',
}

// 主函数
function main() {
  const rootDir = resolve(__dirname, '..')
  const workspaceYamlPath = resolve(rootDir, 'pnpm-workspace.yaml')

  console.log('🔍 检查版本一致性...\n')

  // 读取 pnpm-workspace.yaml
  const yamlContent = readFileSync(workspaceYamlPath, 'utf-8')
  const catalogs = parseCatalogs(yamlContent)

  // 检查 shared-dependencies 中的版本
  const mismatches: { package: string; catalog: string; shared: string }[] = []
  const missing: string[] = []

  for (const [packageName, versionKey] of Object.entries(versionNameMap)) {
    const sharedVersion = VERSIONS[versionKey]
    const catalogVersion = findPackageVersion(catalogs, packageName)

    if (!catalogVersion) {
      missing.push(packageName)
      console.log(`⚠️  ${packageName}: 在 catalogs 中未找到`)
      continue
    }

    if (!sharedVersion) {
      console.log(`⚠️  ${packageName}: 在 shared-dependencies.js 中未找到`)
      continue
    }

    if (catalogVersion !== sharedVersion) {
      mismatches.push({
        package: packageName,
        catalog: catalogVersion,
        shared: sharedVersion,
      })
      console.log(`❌ ${packageName}: catalog=${catalogVersion}, shared=${sharedVersion}`)
    } else {
      console.log(`✅ ${packageName}: ${sharedVersion}`)
    }
  }

  // 输出结果
  console.log('\n' + '='.repeat(50))

  if (mismatches.length === 0 && missing.length === 0) {
    console.log('✅ 所有版本一致！')
    process.exit(0)
  }

  if (mismatches.length > 0) {
    console.log(`\n❌ 发现 ${mismatches.length} 个版本不一致：`)
    console.log('请更新 config/shared-dependencies.js 中的版本常量：')
    for (const mismatch of mismatches) {
      const versionKey = versionNameMap[mismatch.package]
      console.log(`  const ${versionKey.toUpperCase()}_VERSION = '${mismatch.catalog}'`)
    }
  }

  if (missing.length > 0) {
    console.log(`\n⚠️  ${missing.length} 个包在 catalogs 中未找到`)
  }

  process.exit(mismatches.length > 0 ? 1 : 0)
}

main()
