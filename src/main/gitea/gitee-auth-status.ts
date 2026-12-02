import { getGiteaAuthConfig, giteaAuthHeadersForBaseUrl } from './auth-config'
import type { GiteaAuthStatus } from './client'
import { GITEE_API_BASE_URL, GITEE_WEB_BASE_URL } from './gitee-api-dialect'
import { cancelUnreadResponseBody } from '../lib/unread-response-body'

const AUTH_CHECK_TIMEOUT_MS = 4000

function accountName(user: unknown): string | null {
  if (typeof user !== 'object' || user === null) {
    return null
  }
  if ('login' in user && typeof user.login === 'string') {
    return user.login
  }
  return 'name' in user && typeof user.name === 'string' ? user.name : null
}

async function readGiteeAccount(): Promise<string | null | undefined> {
  try {
    const response = await fetch(`${GITEE_API_BASE_URL}/user`, {
      headers: { Accept: 'application/json', ...giteaAuthHeadersForBaseUrl(GITEE_API_BASE_URL) },
      signal: AbortSignal.timeout(AUTH_CHECK_TIMEOUT_MS)
    })
    if (!response.ok) {
      await cancelUnreadResponseBody(response)
      return undefined
    }
    const user: unknown = await response.json()
    return accountName(user)
  } catch {
    return undefined
  }
}

export async function getGiteeAuthStatus(): Promise<GiteaAuthStatus> {
  if (!getGiteaAuthConfig().giteeToken) {
    return {
      configured: false,
      authenticated: false,
      account: null,
      baseUrl: null,
      tokenConfigured: false
    }
  }
  const account = await readGiteeAccount()
  return {
    configured: true,
    authenticated: account !== undefined,
    account: account ?? null,
    baseUrl: GITEE_WEB_BASE_URL,
    tokenConfigured: true
  }
}
