/**
 * 统一配置管理
 */

import { isIP } from './utils/validators.js'
import type { Config } from './types.js'

// 检测 GITLAB_DOMAIN 格式（不输出实际值，避免 Masked 变量问题）
const IP_FORMAT_LABELS: Record<number, string> = {
  4: 'IPv4',
  6: 'IPv6',
  0: '域名 (Domain Name)'
}

const gitlabDomain = process.env.GITLAB_DOMAIN
if (gitlabDomain) {
  console.log(`🔧 GITLAB_DOMAIN 格式: ${IP_FORMAT_LABELS[isIP(gitlabDomain)]}`)
}

export const CONFIG: Config = {
  // GitLab 配置
  gitlabBaseUrl: process.env.GITLAB_BASE_URL || process.env.CI_SERVER_URL,
  gitlabToken: process.env.GITLAB_ACCESS_TOKEN || process.env.CI_JOB_TOKEN,
  projectId: process.env.GITLAB_PROJECT_ID || process.env.CI_PROJECT_ID,
  projectPath: process.env.CI_PROJECT_PATH,
  mrIid: process.env.CI_MERGE_REQUEST_IID,

  // AI 模型配置
  aiModel: (process.env.AI_MODEL as 'CLAUDE' | 'CHATGPT') || 'CLAUDE',
  anthropicKey: process.env.ANTHROPIC_API_KEY,
  openaiKey: process.env.OPENAI_API_KEY
}
