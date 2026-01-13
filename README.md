# AI 代码审查

---

## 🚀 使用步骤

### 1️⃣ Pipeline 设置阶段

在项目的 `.gitlab-ci.yml` 中添加：

```yaml
include:
  - project: 'FINAL_DESTNIAIONAL_AI_YML'  # 替换为实际仓库路径
    ref: main
    file: '/ai-review-baseline.yml'
```

### 2️⃣ 配置环境变量

在 GitLab **Settings > CI/CD > Variables** 中添加：

```bash
# 必需
GITLAB_ACCESS_TOKEN = glpat-xxxxx
AI_MODEL = CLAUDE                    # 或 CHATGPT

# 根据模型选择一个
ANTHROPIC_API_KEY = sk-ant-xxxxx    # Claude
OPENAI_API_KEY = sk-xxxxx           # ChatGPT
```

### 3️⃣ 触发审查

1. 创建 MR
2. 添加标签 `ai-review`（自动触发）或手动触发

**完成！**

---

## 📋 执行流程

```
Pipeline 启动
    ↓
下载 ai-review.js
    ↓
执行: bun ai-review.js
    ↓
1. 获取 MR diff (GitLab API)
2. AI 审查 (Claude/ChatGPT)
3. 评论到 MR (GitLab API)
    ↓
完成 ✅
```

---

## ⚙️ ai-review.js 做什么？

```javascript
// 1. 获取 MR diff
const diff = await getMRDiff(mrIid)

// 2. AI 审查
const review = await aiReview(diff)

// 3. 评论到 MR
await postComment(mrIid, review)
```
---

## 🔧 部署

### 步骤 1: 准备仓库

```bash
# 假设共享仓库: hqxrd/common-ci/web
cd /path/to/hqxrd/common-ci/web

# 复制文件
cp ai-simple.yml ai-review-baseline.yml
cp ai-review-simple.js ai-review.js

# 替换占位符
sed -i '' 's/FINAL_DESTNIAIONAL_AI_YML/mgit.lgroup.co\/hqxrd\/common-ci\/web/g' ai-review-baseline.yml
```

### 步骤 2: 推送

```bash
git add ai-review-baseline.yml ai-review.js
git commit -m "feat: AI 代码审查"
git push origin main
```

### 步骤 3: 测试

在任何项目中：

```yaml
# .gitlab-ci.yml
include:
  - project: 'hqxrd/common-ci/web'
    ref: main
    file: '/ai-review-baseline.yml'
```

创建 MR，手动触发 `ai_code_review` 任务。

---

## 📝 环境变量说明

| 变量 | 必需 | 说明 | 示例 |
|------|------|------|------|
| `GITLAB_ACCESS_TOKEN` | ✅ | GitLab Token | `glpat-xxxxx` |
| `AI_MODEL` | ✅ | AI 模型 | `CLAUDE` / `CHATGPT` |
| `ANTHROPIC_API_KEY` | 条件 | Claude Key | `sk-ant-xxxxx` |
| `OPENAI_API_KEY` | 条件 | OpenAI Key | `sk-xxxxx` |
| `CI_MERGE_REQUEST_IID` | 自动 | MR IID | `123` |
| `GITLAB_PROJECT_ID` | 自动 | 项目 ID | `456` |

---

## 🎯 特性

- ✅ **直接**: 没有复杂的模块化
- ✅ **聚焦**: JavaScript/React 代码审查
- ✅ **快速**: 下载 → 执行 → 完成
- ✅ **可靠**: 基本错误处理

---

## ❓ FAQ

### Q: 如果审查失败会怎样？
A: 不会阻止 Pipeline（`allow_failure: true`），只会在日志中显示错误。

### Q: 支持自定义提示词吗？
A: 可以通过三种方式自定义：
   1. 在项目根目录创建 `.ai-review-prompt.md`（覆盖所有语言）
   2. 在 `prompts/` 目录覆盖特定语言的 prompt
   3. 修改 `language-config.json` 添加新语言支持
   详见 docs/USAGE.md

### Q: 可以过滤特定文件吗？
A: 修改 `getMRDiff()` 函数中的过滤逻辑。

### Q: 支持其他 AI 模型吗？
A: 可以，在 `ai-review.js` 中添加对应的函数即可。

---
