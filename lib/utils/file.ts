import fs from 'fs'
import path from 'path'

/**
 * 安全读取文件
 * @param {string} filePath - 文件路径
 * @returns {string|null} 文件内容，失败返回 null
 */
export function safeReadFile(filePath: string): string | null {
  try {
    return fs.readFileSync(filePath, 'utf-8').trim()
  } catch (error) {
    console.warn(`⚠️ 读取文件失败: ${path.basename(filePath)}`)
    return null
  }
}
