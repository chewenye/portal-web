const path = require('path')

// 从统一配置导入 (按字母顺序)
const { APP_NAME, APP_TITLE, APP_VERSION } = require('@portal-web/shared/config/app.config')
const {
  generateRemotesConfig,
  getMainAppPort,
  appsConfig,
} = require('@portal-web/shared/config/apps.config.cjs')
const { loadEnv, requireBoolEnv, requireNumberEnv } = require('@portal-web/shared/config/env.cjs')
const { getMainAppSharedConfig } = require('@portal-web/shared/config/shared-dependencies.cjs')
const { defineConfig } = require('@vue/cli-service')
const webpack = require('webpack')
const { ModuleFederationPlugin } = require('webpack').container
// 加载环境变量
loadEnv()

const isProduction = process.env.NODE_ENV === 'production'
const mockEnabled = requireBoolEnv('MOCK_ENABLED')
const mockPort = mockEnabled ? requireNumberEnv('MOCK_PORT') : 0

module.exports = defineConfig({
  transpileDependencies: true,
  publicPath: isProduction ? '/' : '/',
  outputDir: 'dist',
  assetsDir: 'assets',
  lintOnSave: 'warning', // 启用 lint 警告

  devServer: {
    port: process.env.PORT_MAIN || getMainAppPort(),
    hot: true,
    open: false,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
    client: {
      overlay: {
        warnings: false,
        errors: true,
      },
    },
    // Mock API 代理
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
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
      extensions: ['.ts', '.tsx', '.js', '.jsx', '.vue', '.json'],
    },

    plugins: [
      new ModuleFederationPlugin({
        name: appsConfig.main.name,

        // 暴露给子应用的模块 (暂无)

        // 引用子应用 - 使用 Promise 格式确保可靠加载
        remotes: generateRemotesConfig(),

        // 共享依赖 - 从统一配置导入
        shared: getMainAppSharedConfig(),
      }),

      // 注入环境变量
      new webpack.DefinePlugin({
        // 应用配置（从 app.config.cjs 统一注入）
        'process.env.APP_NAME': JSON.stringify(APP_NAME),
        'process.env.APP_VERSION': JSON.stringify(APP_VERSION),
        'process.env.MOCK_ENABLED': JSON.stringify(mockEnabled),
        // 注入子应用端口配置，格式: sub_user:8901,sub_order:8902,sub_dashboard:8903
        'process.env.APP_PORTS': JSON.stringify(
          appsConfig.subs
            .filter((app) => app.enabled)
            .map((app) => `${app.name}:${app.port}`)
            .join(','),
        ),
      }),
    ],

    optimization: {
      splitChunks: {
        chunks: 'all',
        cacheGroups: {
          vendor: {
            name: 'vendor',
            test: /[\\/]node_modules[\\/]/,
            priority: 10,
            reuseExistingChunk: true,
          },
          common: {
            name: 'common',
            minChunks: 2,
            priority: 5,
            reuseExistingChunk: true,
          },
        },
      },
    },
  },

  // 注入变量到 HTML 模板
  chainWebpack: (config) => {
    config.plugin('html').tap((args) => {
      args[0].title = APP_TITLE
      return args
    })
  },

  // CSS 变量已通过 index.scss 全局加载，无需 additionalData
})
