export interface Config {
  // GitLab 配置
  gitlabBaseUrl: string | undefined
  gitlabToken: string | undefined
  projectId: string | undefined
  projectPath: string | undefined
  mrIid: string | undefined

  // AI 模型配置
  aiModel: 'CLAUDE' | 'CHATGPT'
  anthropicKey: string | undefined
  openaiKey: string | undefined
}
