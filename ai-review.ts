#!/usr/bin/env node
// ============================================================================
// AI 代码审查 - 主入口
// ============================================================================
//
// 环境变量:
//   GITLAB_ACCESS_TOKEN  - GitLab Access Token (优先，有写入权限)
//   CI_JOB_TOKEN         - CI Job Token (自动注入，仅读取)
//   CI_MERGE_REQUEST_IID - MR IID (自动注入)
//   CI_PROJECT_ID        - 项目 ID (自动注入)
//   CI_PROJECT_PATH      - 项目路径 (自动注入，格式: group/project)
//   AI_MODEL             - CLAUDE | CHATGPT
//   ANTHROPIC_API_KEY    - Claude API Key
//   OPENAI_API_KEY       - ChatGPT API Key
//   TELEGRAM_BOT_TOKEN   - Telegram Bot Token (可选)
//   TELEGRAM_CHAT_ID     - Telegram Chat ID (可选)
//
// 自定义提示词:
//   方式 1: 在项目根目录建立 .ai-review-prompt.md 文件（覆盖所有语言）
//   方式 2: 新增语言支持到 language-config.json 和 prompts/
//
// 新增语言步骤:
//   1. 编辑 language-config.json 新增语言配置
//   2. 在 prompts/ 目录建立对应的 .md 文件
//
// ============================================================================

import { CONFIG } from './lib/config.js'
import { getMRInfo, getMRDiff, postComment } from './lib/gitlab/api.js'
import { aiReview } from './lib/agent/reviewer.js'
import { formatTelegramHTML } from './lib/telegram/formatter.js'
import { sendTelegramNotification } from './lib/telegram/api.js'

interface APIKeyValidator {
  key: string | undefined
  envName: string
  prefix: string
}

// ==================== 主流程 ====================
async function main() {
  console.log('🚀 AI 代码审查开始..')

  // 验证配置
  if (!CONFIG.gitlabToken) throw new Error('缺少 GITLAB_ACCESS_TOKEN 或 CI_JOB_TOKEN')
  if (!CONFIG.mrIid) throw new Error('缺少 CI_MERGE_REQUEST_IID')

  // 验证 API Key 格式
  const API_KEY_VALIDATORS: Record<string, APIKeyValidator> = {
    CLAUDE: {
      key: CONFIG.anthropicKey,
      envName: 'ANTHROPIC_API_KEY',
      prefix: 'sk-ant-'
    },
    CHATGPT: {
      key: CONFIG.openaiKey,
      envName: 'OPENAI_API_KEY',
      prefix: 'sk-'
    }
  }

  const validator = API_KEY_VALIDATORS[CONFIG.aiModel]
  if (!validator) {
    throw new Error(`不支持的 AI 模型: ${CONFIG.aiModel}`)
  }

  if (!validator.key) {
    throw new Error(`使用 ${CONFIG.aiModel} 模型需要设置 ${validator.envName}`)
  }

  if (!validator.key.startsWith(validator.prefix)) {
    throw new Error(`无效的 ${validator.envName} 格式`)
  }

  // 尝试获取 MR 信息（用于 Telegram 通知）
  let mrInfo: any
  try {
    mrInfo = await getMRInfo(CONFIG.mrIid)
    mrInfo.mrIid = CONFIG.mrIid
  } catch (mrInfoError) {
    console.warn('⚠️ 无法获取 MR 信息，使用最小化信息')
    console.warn(`   错误: ${(mrInfoError as Error).message}`)
    const UNKNOW_MSG = 'unknow'
    mrInfo = {
      mrIid: CONFIG.mrIid,
      title: UNKNOW_MSG,
      sourceBranch: process.env.CI_COMMIT_REF_NAME || UNKNOW_MSG,
      targetBranch: process.env.CI_MERGE_REQUEST_TARGET_BRANCH_NAME || UNKNOW_MSG
    }
  }

  let step = ''
  try {
    // 1. 获取 MR diff
    step = 'getMRDiff'
    const { diffs, diffText } = await getMRDiff(CONFIG.mrIid)

    // 2. AI 审查（返回 Markdown）
    step = 'aiReview'
    const review = await aiReview(diffs, diffText)

    // 3. 发布评论到 GitLab
    step = 'postComment'
    const comment = `## 🤖 AI 代码审查报告\n\n${review}\n\n---\n> 🤖 由 ${CONFIG.aiModel} 自动生成`

    await postComment(CONFIG.mrIid, comment)

    // 4. 生成并发送 Telegram 通知
    step = 'sendTelegramNotification'
    try {
      const telegramHtml = formatTelegramHTML(review, mrInfo, false)
      await sendTelegramNotification(telegramHtml)
    } catch (telegramError) {
      console.warn('⚠️ Telegram 通知发送失败，但不影响主流程')
      console.warn(`错误详情: ${(telegramError as Error).message}`)
    }

    console.log('✅ AI 代码审查完成')
    process.exit(0)

  } catch (error) {
    console.error(`❌ 执行失败 [${step}]:`, (error as Error).message)

    // 发送错误通知到 Telegram
    try {
      const errorHtml = formatTelegramHTML((error as Error).message, mrInfo, true)
      await sendTelegramNotification(errorHtml)
    } catch (telegramError) {
      console.warn('⚠️ Telegram 错误通知发送失败')
    }

    process.exit(1)
  }
}

main()
