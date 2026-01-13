export interface LanguageConfig {
  extensions?: string[]
  prompt?: string
}

export interface LanguageConfigMap {
  [key: string]: LanguageConfig
}

export interface GitLabDiff {
  new_path?: string
  old_path?: string
  diff?: string
  deleted_file?: boolean
  new_file?: boolean
}
