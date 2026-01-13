import { CONFIG } from '../config.js'
import buildReviewPrompt from '../prompt/index.js'
import type { GitLabDiff } from '../prompt/types.js'

/**
 * ChatGPT API 通用调用函数
 * @param {string} prompt - 提示词
 * @param {number} temperature - 温度参数（0-1）
 * @returns {Promise<string>} AI 回应
 */
export async function callChatGPT(prompt: string, temperature: number = 0.3): Promise<string> {
  let res: Response
  try {
    res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${CONFIG.openaiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'user', content: prompt }
        ],
        temperature
      })
    })
  } catch (error) {
    throw new Error(`[ChatGPT API] ${(error as Error).message}`)
  }

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`[ChatGPT API] ${res.status} ${text}`)
  }

  const data = await res.json()
  return data.choices[0].message.content
}

/**
 * 使用 ChatGPT 进行代码审查（返回 Markdown）
 */
export async function reviewWithChatGPT(diffs: GitLabDiff[], diffText: string): Promise<string> {
  console.log('🧠 使用 ChatGPT 审查...')
  const prompt = buildReviewPrompt(diffs, diffText)
  const response = await callChatGPT(prompt)

  // 直接返回 AI 生成的 Markdown，不做任何处理
  return response
}
