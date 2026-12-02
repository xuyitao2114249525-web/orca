export const GITEE_WEB_BASE_URL = 'https://gitee.com'
export const GITEE_API_BASE_URL = `${GITEE_WEB_BASE_URL}/api/v5`

// Gitee's v5 API is Gitea-shaped but rejects Gitea's `sort=recentupdate` and pages with `per_page`.
export function isGiteeApiBaseUrl(baseUrl: string): boolean {
  try {
    const url = new URL(baseUrl)
    return url.protocol === 'https:' && url.hostname.toLowerCase() === 'gitee.com'
  } catch {
    return false
  }
}

export function giteaPullRequestListSearchParams(
  baseUrl: string,
  page: number,
  pageLimit: number
): Record<string, string | number> {
  return isGiteeApiBaseUrl(baseUrl)
    ? { state: 'all', sort: 'updated', direction: 'desc', page, per_page: pageLimit }
    : { state: 'all', sort: 'recentupdate', page, limit: pageLimit }
}
