export interface MRInfo {
  title: string
  description: string
  sourceBranch: string
  targetBranch: string
  author: string
  mrIid?: string
}

export interface GitLabApiOptions extends Pick<RequestInit, 'method' | 'body'> {
  headers?: Record<string, string>
}

export interface GitLabMRResponse {
  title?: string
  description?: string
  source_branch?: string
  target_branch?: string
  author?: {
    name?: string
  }
}

export interface GitLabChangesResponse {
  changes: any[] // 使用 any[] 避免循环依赖，实际类型为 GitLabDiff[]
}
