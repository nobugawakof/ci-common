/**
 * 发送 Telegram 消息
 */
export async function sendTelegramMessage(message: string): Promise<boolean> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID

  if (!botToken || !chatId) {
    console.log('⚠️ 未设置 Telegram 配置，跳过 Telegram 通知')
    return false
  }

  const url = `https://api.telegram.org/bot${botToken}/sendMessage`

  // 记录消息长度
  console.log(`📤 准备发送 Telegram 通知 (${message.length} 字符)`)

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML',
        disable_web_page_preview: false
      })
    })

    if (!res.ok) {
      const text = await res.text()
      console.error(`❌ Telegram API 错误: ${res.status} ${text}`)
      return false
    }

    console.log('✅ Telegram 通知已发送')
    return true
  } catch (error) {
    console.error(`❌ 发送 Telegram 消息失败: ${(error as Error).message}`)
    return false
  }
}

/**
 * 验证 HTML 格式
 */
function validateHTMLMessage(html: string): boolean {
  // 基本检查：确保包含必要的元素
  const hasBasicStructure = html.includes('Code Review') &&
                           html.includes('查看完整报告')

  // 检查是否包含 HTML 标签
  const hasHTMLTags = /<[^>]+>/.test(html)

  // 长度检查
  const isValidLength = html.length > 50 && html.length < 4096

  return hasBasicStructure && hasHTMLTags && isValidLength
}

/**
 * 发送 Telegram 通知（统一入口）
 * @param {string} htmlMessage - AI 生成的 HTML 消息
 */
export async function sendTelegramNotification(htmlMessage: string): Promise<boolean> {
  if (!htmlMessage) {
    console.warn('⚠️ Telegram 消息为空，跳过发送')
    return false
  }

  // 验证格式
  if (!validateHTMLMessage(htmlMessage)) {
    console.warn('⚠️ Telegram 消息格式不正确，跳过发送')
    console.warn('消息内容预览:', htmlMessage.substring(0, 200))
    return false
  }

  return await sendTelegramMessage(htmlMessage)
}
