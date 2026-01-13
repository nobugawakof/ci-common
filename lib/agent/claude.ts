import { CONFIG } from '../config.js'
import buildReviewPrompt from '../prompt/index.js'
import type { GitLabDiff } from '../prompt/types.js'

/**
 * Claude API 通用调用函数
 * @param {string} prompt - 提示词
 * @param {number} maxTokens - 最大 token 数
 * @returns {Promise<string>} AI 回应
 */
export async function callClaude(prompt: string, maxTokens: number = 4096): Promise<string> {
  let res: Response
  try {
    res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CONFIG.anthropicKey!,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5',
        max_tokens: maxTokens,
        messages: [{
          role: 'user',
          content: prompt
        }]
      })
    })
  } catch (error) {
    throw new Error(`[Claude API] ${(error as Error).message}`)
  }

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`[Claude API] ${res.status} ${text}`)
  }

  const data = await res.json()
  return data.content[0].text
}

/**
 * 使用 Claude 进行代码审查（返回 Markdown）
 */
export async function reviewWithClaude(diffs: GitLabDiff[], diffText: string): Promise<string> {
  console.log('🧠 使用 Claude 审查...')
  const prompt = buildReviewPrompt(diffs, diffText)
  const response = await callClaude(prompt, 4096)

  // 直接返回 AI 生成的 Markdown，不做任何处理
  return response
}
