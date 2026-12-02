import { afterEach, expect, it, vi } from 'vitest'
import { giteaApiBaseUrlForRepo, giteaAuthHeadersForBaseUrl } from './auth-config'
import { giteaPullRequestListSearchParams } from './gitee-api-dialect'
import { mapGiteaPullRequestState } from './pull-request-mappers'

afterEach(() => {
  vi.unstubAllEnvs()
})

it('lists Gitee pull requests with Gitee sort and page-size params', () => {
  expect(giteaPullRequestListSearchParams('https://gitee.com/api/v1', 2, 50)).toEqual({
    state: 'all',
    sort: 'updated',
    direction: 'desc',
    page: 2,
    per_page: 50
  })
  expect(giteaPullRequestListSearchParams('https://gitea.example/api/v1', 2, 50)).toEqual({
    state: 'all',
    sort: 'recentupdate',
    page: 2,
    limit: 50
  })
})

it('maps Gitee merged state without a merged flag', () => {
  expect(mapGiteaPullRequestState({ state: 'merged' })).toBe('merged')
})

it('pins ORCA_GITEE_TOKEN to https://gitee.com and keeps the Gitea token off gitee.com', () => {
  vi.stubEnv('ORCA_GITEE_TOKEN', 'gitee-token')
  vi.stubEnv('ORCA_GITEA_TOKEN', 'gitea-token')
  vi.stubEnv('ORCA_GITEA_API_BASE_URL', 'https://gitea.example')

  expect(giteaAuthHeadersForBaseUrl('https://gitee.com/api/v1')).toEqual({
    Authorization: 'token gitee-token'
  })
  expect(giteaAuthHeadersForBaseUrl('http://gitee.com/api/v1')).toEqual({})
  expect(giteaAuthHeadersForBaseUrl('https://gitee.com.attacker.example/api/v1')).toEqual({})
  expect(giteaAuthHeadersForBaseUrl('https://gitea.example/api/v1')).toEqual({
    Authorization: 'token gitea-token'
  })
  expect(giteaApiBaseUrlForRepo('https://gitee.com/api/v1')).toBe('https://gitee.com/api/v1')
  expect(giteaApiBaseUrlForRepo('https://other.example/api/v1')).toBe(
    'https://gitea.example/api/v1'
  )

  vi.stubEnv('ORCA_GITEE_TOKEN', '')
  expect(giteaAuthHeadersForBaseUrl('https://gitee.com/api/v1')).toEqual({})
})
