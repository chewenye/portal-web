import {
  dateFormats,
  errorMessages,
  httpConfig,
  paginationDefaults,
  routeDefaults,
} from '../config/project.config'

export const APP_NAME = process.env.APP_NAME as string

export const APP_VERSION = process.env.APP_VERSION as string

export const TOKEN_PREFIX = 'Bearer '

export const REQUEST_TIMEOUT = httpConfig.timeout

export const DEFAULT_PAGE_SIZE = paginationDefaults.defaultPageSize

export const PAGE_SIZE_OPTIONS = [...paginationDefaults.pageSizeOptions]

export const DATE_FORMAT = dateFormats.date

export const DATETIME_FORMAT = dateFormats.datetime

export const TIME_FORMAT = dateFormats.time

export const WHITE_LIST = [...routeDefaults.whiteList]

export const DEFAULT_ROUTE = routeDefaults.defaultRoute

export const LOGIN_ROUTE = routeDefaults.loginRoute

export const ERROR_MESSAGES: Record<string, string> = { ...errorMessages }
