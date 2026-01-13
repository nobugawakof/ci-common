import { CONFIG } from '../config.js'
import type { MRInfo } from '../gitlab/types.js'

/**
 * 格式化 Telegram HTML 消息（纯代码生成）
 */
export function formatTelegramHTML(
  reviewOrError: string,
  mrInfo: MRInfo,
  isError: boolean = false
): string {
  const mrUrl = `${CONFIG.gitlabBaseUrl}/${CONFIG.projectPath}/-/merge_requests/${mrInfo.mrIid || process.env.CI_MERGE_REQUEST_IID}`

  let summary: string
  if (isError) {
    summary = `❌ ${reviewOrError}`
  } else {
    summary = extractSummary(reviewOrError)
  }

  const statusEmoji = isError ? '❌' : '✅'
  const statusText = isError ? '失败' : '完成'
  const sectionTitle = isError ? '错误信息' : '总体建议'

  const html = `${statusEmoji} <b>Code Review ${statusText}</b>

📋 <code>${CONFIG.projectPath}</code>
🔗 <b>MR #${mrInfo.mrIid || process.env.CI_MERGE_REQUEST_IID}: ${mrInfo.title}</b>
🔀 <code>${mrInfo.sourceBranch}</code> → <code>${mrInfo.targetBranch}</code>

📝 <b>${sectionTitle}</b>
${summary}

<a href="${mrUrl}">🔗 查看完整报告</a>`

  return html
}

/**
 * 从 review 中提取总体建议章节内容
 */
function extractSummary(review: string): string {
  const lines = review.split('\n')
  let inSummary = false
  const summaryLines: string[] = []

  for (const line of lines) {
    // 检测到「总体建议」章节开始
    if (line.trim().startsWith('## 总体建议')) {
      inSummary = true
      continue
    }

    // 遇到下一个章节标题（## 开头）则停止
    if (inSummary && line.trim().startsWith('##')) {
      break
    }

    // 收集总体建议内容并移除 Markdown 粗体标记
    if (inSummary && line.trim()) {
      const cleanedLine = line.trim().replace(/\*\*(.*?)\*\*/g, '$1')
      summaryLines.push(cleanedLine)
    }
  }

  return summaryLines.join('\n') || '无总体建议'
}