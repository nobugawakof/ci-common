import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { safeReadFile } from '../utils/file.js'
import { DEFAULT_PROMPT, REVIEW_INSTRUCTIONS } from './constants.js'
import type { LanguageConfig, LanguageConfigMap, GitLabDiff } from './types.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/**
 * 加载语言配置
 */
export function loadLanguageConfig(): LanguageConfigMap {
  const configFile = path.resolve(__dirname, '../../config/language-config.json')
  if (fs.existsSync(configFile)) {
    try {
      return JSON.parse(fs.readFileSync(configFile, 'utf-8'))
    } catch (error) {
      console.warn(`⚠️ 语言配置文件解析失败: ${(error as Error).message}`)
      return {}
    }
  }
  return {}
}

/**
 * 检测 MR 中使用的语言
 */
export function detectLanguages(diffs: GitLabDiff[]): string[] {
  const languageConfig = loadLanguageConfig()
  const languages = new Set<string>()

  for (const diff of diffs) {
    const filePath = diff.new_path || diff.old_path
    if (!filePath) continue

    const ext = filePath.substring(filePath.lastIndexOf('.'))

    for (const [lang, config] of Object.entries(languageConfig)) {
      if (config.extensions && config.extensions.includes(ext)) {
        languages.add(lang)
      }
    }
  }

  return Array.from(languages)
}

/**
 * 读取语言特定的 prompt
 */
export function loadPrompt(language: string): string | null {
  const languageConfig = loadLanguageConfig()
  const config = languageConfig[language]

  if (!config || !config.prompt) {
    return null
  }

  // 安全检查
  const promptFileName = config.prompt
  const promptsDir = path.resolve(__dirname, '../../config/prompts')
  const promptFile = path.resolve(promptsDir, promptFileName)

  // 确保解析后的路径仍在 prompts 目录内
  if (!promptFile.startsWith(promptsDir + path.sep)) {
    console.warn(`⚠️ 不安全的 prompt 路径: ${promptFileName}`)
    return null
  }

  return safeReadFile(promptFile)
}

/**
 * 组合多个语言的 prompts
 */
export function getPrompt(diffs: GitLabDiff[]): string {
  // 优先检查自定义 prompt
  const customPromptFile = path.resolve(__dirname, '../../custom-prompt.md')
  if (fs.existsSync(customPromptFile)) {
    console.log('📝 使用项目自定义提示词')
    const customPrompt = safeReadFile(customPromptFile)
    if (customPrompt) {
      console.log('📄 提示词内容:')
      console.log('----------------------------------------')
      console.log(customPrompt)
      console.log('----------------------------------------')
      return customPrompt
    }
  }

  // 检测语言并加载对应 prompts
  const languages = detectLanguages(diffs)

  if (languages.length === 0) {
    console.log('⚠️ 未检测到语言，使用预设提示词')
    return DEFAULT_PROMPT
  }

  console.log(`🔍 检测到语言: ${languages.join(', ')}`)

  const prompts = languages
    .map(lang => loadPrompt(lang))
    .filter((p): p is string => p !== null)

  if (prompts.length === 0) {
    console.log('⚠️ 未找到对应语言提示词，使用预设提示词')
    return DEFAULT_PROMPT
  }

  // 如果只有一个语言，直接返回
  if (prompts.length === 1) {
    console.log(`📄 使用 ${languages[0]} 提示词:`)
    return prompts[0]
  }

  // 多语言：组合所有 prompts
  const combinedPrompt = `你是经验丰富的代码审查专家。本次 MR 包含多种语言，请针对不同语言的文件使用对应的审查标准：

${prompts.map((p, i) => `### ${languages[i].toUpperCase()} 审查标准\n${p}`).join('\n\n')}

请针对每个文件使用对应语言的审查标准进行审查。`
  console.log(`📄 使用组合提示词 (${languages.join(', ')}):`)
  return combinedPrompt
}

/**
 * 获取完整的 Prompt（包含审查指示）
 */
export function getFinalPrompt(diffs: GitLabDiff[]): string {
  const prompt = getPrompt(diffs)
  return `${prompt}\n\n${REVIEW_INSTRUCTIONS}`
}
