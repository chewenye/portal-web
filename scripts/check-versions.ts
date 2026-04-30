/**
 * 版本检查脚本 (CI 使用)
 * 检查 package.json 中是否有未使用 catalog: 的依赖
 *
 * @file scripts/check-versions.ts
 */

import { readFileSync } from 'fs'
import { resolve } from 'path'

import { globSync } from 'glob'

interface PackageJson {
  name: string
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

// 应该使用 catalog: 协议的包列表
const CATALOG_PACKAGES = [
  // Vue 生态
  'vue',
  'vue-router',
  'pinia',
  'vue-i18n',
  '@vueuse/core',
  'pinia-plugin-persistedstate',
  // UI 框架
  'ant-design-vue',
  '@ant-design/icons-vue',
  // 构建工具
  'webpack',
  '@vue/cli-service',
  '@vue/cli-plugin-typescript',
  '@vue/cli-plugin-router',
  '@vue/cli-plugin-pinia',
  'vue-tsc',
  'typescript',
  'sass',
  'sass-loader',
  'css-loader',
  'style-loader',
  // 工具库
  'axios',
  'dayjs',
  'lodash-es',
  'nprogress',
  'echarts',
  'vue-echarts',
  // 类型定义
  '@types/node',
  '@types/lodash-es',
  '@types/nprogress',
  // 开发工具
  'serve',
  'concurrently',
  'cross-env',
  'rimraf',
  // 代码质量
  'eslint',
  '@typescript-eslint/eslint-plugin',
  '@typescript-eslint/parser',
  'eslint-config-prettier',
  'eslint-plugin-import',
  'eslint-plugin-vue',
  'prettier',
  'stylelint',
  'stylelint-config-prettier',
  'stylelint-config-standard-scss',
  // 测试工具
  'vitest',
  '@vitest/coverage-v8',
  '@vue/test-utils',
  '@playwright/test',
  'happy-dom',
  // Git 工具
  '@commitlint/cli',
  '@commitlint/config-conventional',
  'husky',
  'lint-staged',
  'cz-git',
  // Vite
  'vite',
  '@vitejs/plugin-vue',
]

// 检查依赖是否使用 catalog: 协议
function checkCatalogUsage(deps: Record<string, string> | undefined, scope: string): string[] {
  if (!deps) return []

  const issues: string[] = []

  for (const [name, version] of Object.entries(deps)) {
    // workspace:* 协议不需要检查
    if (version.startsWith('workspace:')) continue

    // 检查是否应该使用 catalog:
    if (CATALOG_PACKAGES.includes(name) && !version.startsWith('catalog:')) {
      issues.push(`${scope}: ${name}@${version} 应使用 catalog: 协议`)
    }
  }

  return issues
}

function main() {
  console.log('🔍 检查 package.json catalog 使用情况...\n')

  const rootDir = resolve(__dirname, '..')
  const packageFiles = globSync('packages/*/package.json', { cwd: rootDir })

  let hasIssues = false

  for (const file of packageFiles) {
    const filePath = resolve(rootDir, file)
    const content = JSON.parse(readFileSync(filePath, 'utf-8')) as PackageJson

    const issues = [
      ...checkCatalogUsage(content.dependencies, `${content.name}/dependencies`),
      ...checkCatalogUsage(content.devDependencies, `${content.name}/devDependencies`),
      ...checkCatalogUsage(content.peerDependencies, `${content.name}/peerDependencies`),
    ]

    if (issues.length > 0) {
      hasIssues = true
      console.log(`❌ ${content.name}:`)
      issues.forEach((issue) => console.log(`   ${issue}`))
    } else {
      console.log(`✅ ${content.name}`)
    }
  }

  // 也检查根目录的 package.json
  const rootPackagePath = resolve(rootDir, 'package.json')
  const rootContent = JSON.parse(readFileSync(rootPackagePath, 'utf-8')) as PackageJson

  const rootIssues = [...checkCatalogUsage(rootContent.devDependencies, 'root/devDependencies')]

  if (rootIssues.length > 0) {
    hasIssues = true
    console.log(`❌ root (package.json):`)
    rootIssues.forEach((issue) => console.log(`   ${issue}`))
  } else {
    console.log(`✅ root (package.json)`)
  }

  console.log('\n' + '='.repeat(50))

  if (hasIssues) {
    console.log('❌ 发现未使用 catalog: 协议的依赖')
    process.exit(1)
  }

  console.log('✅ 所有依赖正确使用 catalog: 协议')
  process.exit(0)
}

main()
