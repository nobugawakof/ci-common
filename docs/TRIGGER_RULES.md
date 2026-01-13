# AI 代码审查触发规则说明

## 📋 规则概览

`ai-code-review-execute` 使用**三条规则**，从上到下依次检查，**第一个匹配的规则生效**。

```yaml
.rules:ai-code-review-execute:
  rules:
    # 规则 1: Commit message 包含 @AI-REVIEW 时自动触发（任何分支）
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event" && $CI_COMMIT_MESSAGE =~ /@AI-REVIEW/i'
      when: on_success

    # 规则 2: 目标分支为 release/* 时自动触发（无需 @AI-REVIEW）
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event" && $CI_MERGE_REQUEST_TARGET_BRANCH_NAME =~ /^release\//'
      when: on_success

    # 规则 3: 其他情况跳过
    - when: never
```

---

## 🎯 规则执行逻辑

### JavaScript 伪代码示意

```javascript
let checkResult = null;

// 规则 1: 检查是否含 @AI-REVIEW（任何分支）
if (MR_REQUEST && CommitMessage.includes('@AI-REVIEW')) {
  checkResult = "自动执行";
}

// 规则 2: 检查是否为 release/* 分支（只有规则 1 没匹配才检查）
if (checkResult === null && MR_REQUEST && TARGET_BRANCH.startsWith('release/')) {
  checkResult = "自动执行";
}

// 规则 3: 所有规则都没匹配
if (checkResult === null) {
  checkResult = "跳过";
}
```

**关键**：
1. 规则 1 优先：只要有 `@AI-REVIEW`，任何分支都会执行
2. 规则 2 兜底：如果没有 `@AI-REVIEW`，但是 `release/*` 分支也会执行
3. 这是 **OR 逻辑**：`@AI-REVIEW` **或** `release/*` 分支，满足任一条件即执行

---

## 📊 完整触发场景表

**理解方式**：这是 **OR 逻辑** - `@AI-REVIEW` **或** `release/*` 分支，满足任一条件即执行。

| # | Pipeline 类型 | Commit Message | TARGET_BRANCH | 匹配规则 | 执行方式 | 说明 |
|---|-------------|---------------|---------------|---------|---------|------|
| 1 | MR | `@AI-REVIEW` | `release/1.0` | 规则 1 | 🚀 自动执行 | 规则 1 匹配（有 @AI-REVIEW） |
| 2 | MR | `@AI-REVIEW` | `release/v2.0` | 规则 1 | 🚀 自动执行 | 规则 1 匹配（有 @AI-REVIEW） |
| 3 | MR | `@AI-REVIEW` | `main` | 规则 1 | 🚀 自动执行 | 规则 1 匹配（有 @AI-REVIEW） |
| 4 | MR | `@AI-REVIEW` | `develop` | 规则 1 | 🚀 自动执行 | 规则 1 匹配（有 @AI-REVIEW） |
| 5 | MR | `@AI-REVIEW` | `feature/*` | 规则 1 | 🚀 自动执行 | 规则 1 匹配（有 @AI-REVIEW） |
| - | - | - | - | - | - | - |
| 6 | MR | **无** `@AI-REVIEW` | `release/1.0` | 规则 2 | 🚀 自动执行 | 规则 2 匹配（release 分支） |
| 7 | MR | **无** `@AI-REVIEW` | `release/v2.0` | 规则 2 | 🚀 自动执行 | 规则 2 匹配（release 分支） |
| 8 | MR | **无** `@AI-REVIEW` | `main` | 规则 3 | ⏭️ 跳过 | 无 @AI-REVIEW 且非 release 分支 |
| 9 | MR | **无** `@AI-REVIEW` | `develop` | 规则 3 | ⏭️ 跳过 | 无 @AI-REVIEW 且非 release 分支 |
| 10 | MR | **无** `@AI-REVIEW` | `feature/*` | 规则 3 | ⏭️ 跳过 | 无 @AI-REVIEW 且非 release 分支 |
| - | - | - | - | - | - | - |
| 11 | Push (非 MR) | 含 `@AI-REVIEW` | - | 规则 3 | ⏭️ 跳过 | 非 MR Pipeline |
| 12 | Push (非 MR) | **无** `@AI-REVIEW` | - | 规则 3 | ⏭️ 跳过 | 非 MR Pipeline |
| 13 | Scheduled | 任何 | - | 规则 3 | ⏭️ 跳过 | 非 MR Pipeline |
| 14 | Web Trigger | 任何 | - | 规则 3 | ⏭️ 跳过 | 非 MR Pipeline |

---

## 📝 关键记忆点

| 记忆点 | 说明 |
|--------|------|
| `@AI-REVIEW` = 自动执行 | 无论目标分支是什么 |
| `release/*` = 自动执行 | 无论有没有 `@AI-REVIEW` |
| 普通 MR（无上述两条件） | 跳过 |
| 非 MR Pipeline | 完全不执行 |

---
