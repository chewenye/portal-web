const path = require('path')

// 从统一配置导入
const { APP_TITLE } = require('@portal-web/shared/config/app.config')
const { getSubAppByName } = require('@portal-web/shared/config/apps.config.cjs')
const { loadEnv, requireBoolEnv, requireNumberEnv } = require('@portal-web/shared/config/env.cjs')
const { getSubAppSharedConfig } = require('@portal-web/shared/config/shared-dependencies.cjs')
const { defineConfig } = require('@vue/cli-service')
const webpack = require('webpack')
const { ModuleFederationPlugin } = require('webpack').container

// 加载环境变量
loadEnv()

// 获取当前子应用配置
const appConfig = getSubAppByName('sub_dashboard')

const mockEnabled = requireBoolEnv('MOCK_ENABLED')
const mockPort = mockEnabled ? requireNumberEnv('MOCK_PORT') : 0

module.exports = defineConfig({
  transpileDependencies: true,
  publicPath:
    process.env.NODE_ENV === 'production'
      ? '/sub-dashboard/'
      : `http://localhost:${appConfig.port}/`,
  outputDir: 'dist',

  devServer: {
    port: process.env.PORT_SUB_DASHBOARD || appConfig.port,
    hot: true,
    headers: { 'Access-Control-Allow-Origin': '*' },
    // Mock API 代理（与 main-app 保持一致）
    proxy: mockEnabled
      ? {
          '/api': {
            target: `http://localhost:${mockPort}`,
            changeOrigin: true,
            secure: false,
          },
        }
      : undefined,
  },

  configureWebpack: {
    resolve: {
      alias: { '@': path.resolve(__dirname, 'src') },
      extensions: ['.ts', '.tsx', '.js', '.jsx', '.vue', '.json'],
    },

    // 开发环境禁用 splitChunks：防止 vue-cli 默认分割的 chunk-vendors/chunk-common
    // 导致 MF remoteEntry.js IIFE 延迟处理返回 undefined（容器不可用）
    // 生产环境不受影响（子应用通过 nginx 独立部署，chunks 可正确加载）
    optimization: process.env.NODE_ENV === 'development' ? { splitChunks: false } : undefined,

    plugins: [
      new ModuleFederationPlugin({
        name: appConfig.name,
        filename: 'remoteEntry.js',

        // 暴露的组件 - 从统一配置导入
        exposes: appConfig.exposes,

        // 共享依赖 - 从统一配置导入
        shared: getSubAppSharedConfig(),
      }),

      // 注入环境变量
      // Mock 模式下强制使用相对路径 /api，确保请求走 devServer proxy
      // 非 Mock 模式使用环境变量中的实际后端地址
      new webpack.DefinePlugin({
        'process.env.API_URL': JSON.stringify(mockEnabled ? '/api' : (process.env.API_URL || '/api')),
      }),
    ],
  },

  // 注入变量到 HTML 模板
  chainWebpack: (config) => {
    config.plugin('html').tap((args) => {
      args[0].title = `数据看板 - ${APP_TITLE}`
      return args
    })
  },

  // CSS 变量已通过 index.scss 全局加载，无需 additionalData
})
