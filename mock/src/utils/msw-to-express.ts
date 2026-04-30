/**
 * MSW Handler -> Express 路由适配器
 *
 * 将 MSW (Mock Service Worker) handler 转换为 Express 路由，
 * 消除 server.ts 与 handlers/ 之间的数据和路由重复。
 *
 * 原理：MSW v2 的 HttpHandler 暴露 info.method / info.path，
 * resolver 接收 { request, params, cookies } 并返回 HttpResponse (标准 Response)。
 * 本模块在 Express 中为每个 handler 构造等价的调用环境，
 * 然后将返回的 Response 回写给 Express 客户端。
 */

import type { Express, Request, Response } from 'express'
import type { HttpHandler } from 'msw'

/**
 * 将一组 MSW handler 注册到 Express app 上
 */
export function registerMswHandlers(app: Express, handlers: HttpHandler[]): void {
  for (const handler of handlers) {
    registerOne(app, handler)
  }
}

// ---------- 内部实现 ----------

/** 安全读取 handler.info 上的 method / path */
function getHandlerMeta(handler: HttpHandler): { method: string; path: string } {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const info = (handler as any).info
  return {
    method: String(info.method).toLowerCase(),
    path: String(info.path),
  }
}

/** 安全调用 protected resolver */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function invokeResolver(handler: HttpHandler, args: any): Promise<Response | undefined> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (handler as any).resolver(args) as Promise<Response | undefined>
}

function registerOne(app: Express, handler: HttpHandler): void {
  const { method, path } = getHandlerMeta(handler)

  // Express 路由方法: app.get / app.post / ...
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const routeFn = (app as any)[method] as
    | ((p: string, fn: (req: Request, res: Response) => void) => void)
    | undefined

  if (!routeFn) {
    console.warn(`[msw-to-express] Unsupported HTTP method: ${method}`)
    return
  }

  routeFn.call(app, path, async (req: Request, res: Response) => {
    try {
      // 1) 把 Express req 转成标准 Web Request
      const baseUrl = `${req.protocol}://${req.get('host') || 'localhost'}`
      const url = new URL(req.originalUrl, baseUrl)
      const webRequest = new Request(url.toString(), {
        method: req.method,
        headers: toHeaders(req),
        body: hasBody(req) ? JSON.stringify(req.body) : undefined,
      })

      // 2) 构造 MSW resolver 所需的参数
      const resolverArgs = {
        request: webRequest,
        requestId: `express-${Date.now()}`,
        params: { ...req.params },
        cookies: (req as any).cookies ?? {},
      }

      // 3) 调用 MSW resolver
      const mswResponse = await invokeResolver(handler, resolverArgs)

      if (!mswResponse) {
        res
          .status(502)
          .json({ code: 502, message: 'Mock handler returned no response', data: null })
        return
      }

      // 4) 回写 Express response
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const statusCode: number = (mswResponse as any).status as number
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const body: any = await (mswResponse as Response).json()
      res.status(statusCode).json(body)
    } catch (err) {
      console.error(`[msw-to-express] Error in ${method.toUpperCase()} ${path}:`, err)
      res.status(500).json({ code: 500, message: (err as Error).message, data: null })
    }
  })
}

function toHeaders(req: Request): Record<string, string> {
  const headers: Record<string, string> = {}
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') {
      headers[key] = value
    } else if (Array.isArray(value)) {
      headers[key] = value.join(', ')
    }
  }
  return headers
}

function hasBody(req: Request): boolean {
  return ['POST', 'PUT', 'PATCH'].includes(req.method) && req.body !== undefined
}
