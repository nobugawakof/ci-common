# GitLab 版本兼容性

## 📋 目標版本

**GitLab 15.3.2**（mgit 環境）

---

## 🔧 使用的 GitLab CI/CD 功能

本系統使用以下 GitLab CI/CD 功能，均已在 GitLab 15.3.2 驗證：

| 功能 | 引入版本 | 使用位置 | 狀態 |
|------|---------|---------|------|
| `extends` | GitLab 11.3 | `ai-review-baseline.yml` | ✅ 支援 |
| `include: local` | GitLab 11.4 | `ai-review-baseline.yml` | ✅ 支援 |
| `needs` | GitLab 12.2 | `review_execute` | ✅ 支援 |
| `rules` | GitLab 12.3 | `templates/rules.yml` | ✅ 支援 |

---

## 📝 功能說明

### 使用 `extends` 複用 rules

```yaml
# templates/rules.yml
.rules:ai-code-review:
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
```

```yaml
# ai-review-baseline.yml
review_prepare:
  extends: .rules:ai-code-review  # GitLab 11.3+
```

### 使用 `include: local` 模組化配置

```yaml
include:
  - local: '/templates/stages.yml'
  - local: '/templates/variables.yml'
  - local: '/templates/rules.yml'
```

### 使用 `needs` 控制 Job 執行順序

```yaml
review_execute:
  needs:
    - job: review_prepare
```

### 使用 `rules` 條件觸發

```yaml
rules:
  - if: '$CI_PIPELINE_SOURCE == "merge_request_event" && $CI_MERGE_REQUEST_LABELS =~ /ai-review/'
    when: on_success
  - if: '$CI_MERGE_REQUEST_TARGET_BRANCH_NAME =~ /^release\//'
    when: on_success
```

---
