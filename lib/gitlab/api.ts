import { CONFIG } from '../config.js'
import type { GitLabDiff } from '../prompt/types.js'
import type {
  MRInfo,
  GitLabApiOptions,
  GitLabMRResponse,
  GitLabChangesResponse
} from './types.js'

/**
 * GitLab API 统一请求函数
 */
export async function gitlabApi<T = unknown>(path: string, options: GitLabApiOptions = {}): Promise<T> {
  const url = `${CONFIG.gitlabBaseUrl}/api/v4/projects/${encodeURIComponent(CONFIG.projectId!)}${path}`

  // 判断使用哪种认证方式
  const usingAccessToken = !!process.env.GITLAB_ACCESS_TOKEN
  const authHeader = usingAccessToken ? 'PRIVATE-TOKEN' : 'JOB-TOKEN'

  // 打印 options 以了解实际传入的属性
  // console.log('🔍 GitLabApiOptions:', JSON.stringify(options, null, 2))

  let res: Response
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        [authHeader]: CONFIG.gitlabToken!,
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    })
  } catch (error) {
    throw new Error(`[GitLab API] ${url} - ${(error as Error).message}`)
  }

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`[GitLab API] ${url} - ${res.status} ${text}`)
  }

  return res.json()
}

/**
 * 获取 MR 基本信息
 */
export async function getMRInfo(mrIid: string): Promise<MRInfo> {
  console.log(`📥 获取 MR #${mrIid} 的基本信息..`)

  const mrData = await gitlabApi<GitLabMRResponse>(`/merge_requests/${mrIid}`)

  return {
    title: mrData.title || '',
    description: mrData.description || '',
    sourceBranch: mrData.source_branch || '',
    targetBranch: mrData.target_branch || '',
    author: mrData.author?.name || ''
  }
}

/**
 * 获取 MR Diff
 */
export async function getMRDiff(mrIid: string): Promise<{ diffs: GitLabDiff[], diffText: string }> {
  console.log(`📥 获取 MR #${mrIid} 的变更..`)

  // GitLab 15.7+ 使用 /diffs，旧版本使用 /changes
  let diffs: GitLabDiff[]
  let diffsSource = ''
  try {
    diffs = await gitlabApi<GitLabDiff[]>(`/merge_requests/${mrIid}/diffs`)
    diffsSource = '/diffs'
    console.log('✅ 使用 /diffs endpoint')
  } catch (error) {
    console.log('⚠️ /diffs endpoint 不可用，降级使用 /changes')
    const data = await gitlabApi<GitLabChangesResponse>(`/merge_requests/${mrIid}/changes`)
    diffs = data.changes
    diffsSource = '/changes'
  }

  if (!diffs || diffs.length === 0) {
    throw new Error('未找到变更内容')
  }

  // 过滤无效文件
  const filtered = diffs.filter(d => {
    const path = d.new_path || d.old_path

    // 过滤 lock 文件
    if (/(package-lock|yarn\.lock|\.min\.)/.test(path || '')) {
      return false
    }

    // 过滤没有实际 diff 内容的文件
    if (!d.diff || d.diff.trim() === '') return false

    return true
  })

  console.log(`✅ 获取到 ${filtered.length} 个文件变更`)

  // 构建 diff 文本
  let diffText = ''
  for (const diff of filtered) {
    diffText += `\n\n---\n📄 ${diff.new_path}\n\`\`\`diff\n${diff.diff}\n\`\`\``
  }

  return { diffs: filtered, diffText }
}

/**
 * 发布评论到 MR
 */
export async function postComment(mrIid: string, comment: string): Promise<void> {
  await gitlabApi(`/merge_requests/${mrIid}/notes`, {
    method: 'POST',
    body: JSON.stringify({ body: comment })
  })

  const mrUrl = `${CONFIG.gitlabBaseUrl}/${CONFIG.projectPath}/-/merge_requests/${mrIid}`
  console.log(`✅ 已提交评论: ${mrUrl}`)
}
