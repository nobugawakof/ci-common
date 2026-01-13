import { CONFIG } from '../config.js'
import { reviewWithClaude } from './claude.js'
import { reviewWithChatGPT } from './chatgpt.js'
import type { GitLabDiff } from '../prompt/types.js'

type ReviewFn = (diffs: GitLabDiff[], diffText: string) => Promise<string>

const REVIEWERS: Record<string, ReviewFn> = {
  CLAUDE: reviewWithClaude,
  CHATGPT: reviewWithChatGPT
}

/**
 * AI 审查统一入口（返回 Markdown 文本）
 */
export async function aiReview(diffs: GitLabDiff[], diffText: string): Promise<string> {
  const reviewer = REVIEWERS[CONFIG.aiModel]

  if (!reviewer) {
    throw new Error(`不支持的 AI 模型: ${CONFIG.aiModel}`)
  }

  const markdownReview = await reviewer(diffs, diffText)
  console.log('✅ AI 审查完成')
  return markdownReview
}
