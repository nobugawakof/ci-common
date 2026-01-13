import { getFinalPrompt } from './loader.js'
import type { GitLabDiff } from './types.js'

/**
 * 构建 Code Review 的完整 Prompt（包含结构化输出要求）
 */
export default function buildReviewPrompt(diffs: GitLabDiff[], diffText: string): string {
  const finalPrompt = getFinalPrompt(diffs)

  return `${finalPrompt}

以下是 Git diff:
${diffText}`
}
