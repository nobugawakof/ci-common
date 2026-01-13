# AI 代码审查系统使用指南

## 📦 快速开始

### 步骤 1: 在项目中引入

在项目的 `.gitlab-ci.yml` 中加入：

```yaml
include:
  - project: 'hqxrd/ci-common'
    ref: main
    file: '/ai-review-baseline.yml'
```

### 步骤 2: 设置环境变量

到项目的 **Settings → CI/CD → Variables** 新增：

| Key | Value | 说明 |
|-----|-------|------|
| `GITLAB_ACCESS_TOKEN` | `glpat-xxxxx` | Project Access Token (api scope) |
| `ANTHROPIC_API_KEY` | `sk-ant-xxxxx` | Claude API Key |
| `AI_MODEL` | `CLAUDE` | 可选，预设为 CLAUDE |

### 步骤 3: 触发审查

- 建立 MR
- 添加标签 `ai-review`（自动触发）
- 或手动触发 `ai_code_review` job

---

## 🎯 支持的语言

系统会自动检测 MR 中的文件类型，并使用对应的 prompt 进行审查。

---

## 🔧 自定义配置（三种方式）

### 方式 1: 新增语言支持

如果项目使用其他语言（如 Python、Go），在项目根目录建立 `language-config.json`：

```json
{
  "python": {
    "extensions": [".py"],
    "prompt": "python.md"
  }
}
```

然后建立对应的 prompt 文件：

```bash
项目根目录/
├── language-config.json
└── prompts/
    └── python.md
```

**prompts/python.md 范例：**
```markdown
你是经验丰富的 Python 代码审查专家。

请从以下维度审查代码：
- **性能优化**: 列表推导式、生成器使用、内存管理
- **可读性**: PEP 8 规范、命名规范、函数设计
- **安全性**: SQL Injection、输入验证、依赖漏洞
- **最佳实践**: 类型提示、异常处理、模块化设计
- **潜在 Bug**: None 处理、可变默认参数、变量作用域

输出格式：
- 使用 Markdown
- 按文件分类
- 🔴 严重问题 / 🟡 建议改进 / 🟢 优化建议

技术栈：Python
```

### 方式 2: 覆盖特定语言的 Prompt

如果只想修改特定语言的审查标准，直接在项目根目录建立 `prompts/` 目录：

```bash
项目根目录/
└── prompts/
    └── react.md  # 覆盖预设的 React prompt
```

**prompts/react.md 范例（自定义审查重点）：**
```markdown
你是 React 代码审查专家，熟悉我们公司的编码规范。

请特别注意以下项目：
- **必须使用 Ant Design 组件**（不可使用其他 UI 库）
- **禁止使用 Class Component**（只允许 Functional Component + Hooks）
- **状态管理必须使用 Redux Toolkit**
- **API 调用必须使用公司封装的 request.ts**
- **必须处理所有 Promise 的 catch**

输出格式：
- 使用 Markdown
- 🔴 严重违规（必须修正）
- 🟡 建议改进
- 如无问题：「✅ 符合编码规范」
```

### 方式 3: 单一提示词覆盖所有语言

如果想对所有文件使用同一套审查标准，建立 `.ai-review-prompt.md`：

```bash
项目根目录/
└── .ai-review-prompt.md
```

**范例：**
```markdown
你是代码审查专家。本项目使用多种技术栈，请针对不同类型的文件给予适当建议。

## 通用审查标准
- **安全性**: 绝对优先，任何安全漏洞必须标注 🔴
- **性能**: 关注性能瓶颈
- **可维护性**: 代码是否易于理解和修改

## 技术栈
- 前端: React + TypeScript
- 后端: Java Spring Boot
- 数据库: MySQL

## 特殊要求
- 所有 API 端点必须有权限检查
- 前端表单必须有输入验证
- 敏感数据（密码、Token）不可写入日志

请根据文件类型给予专业建议。
```

---

## 📊 配置优先级与覆盖机制

系统按以下顺序加载配置（越上面优先权越高）：

```
1. .ai-review-prompt.md         ← 最高优先，覆盖所有语言检测
2. 项目 prompts/ 目录          ← 覆盖特定语言的 prompt
3. 项目 language-config.json   ← 完全覆盖语言配置
4. 共享仓库预设配置            ← 预设配置
```

### 覆盖行为总结

| 文件 | 覆盖行为 | 适用场景 |
|------|---------|---------|
| `.ai-review-prompt.md` | **忽略所有语言检测** | 统一所有语言的审查标准（如：公司规范） |
| `prompts/*.md` | **部分覆盖**（只覆盖同名文件） | 只调整特定语言的审查标准 |
| `language-config.json` | **完全覆盖**（取代所有预设） | 项目语言与共享仓库完全不同 |

### 实际范例

**范例 1: 部分覆盖 prompts/**
```bash
# 你的项目
prompts/
└── react.md  # 自定义 React 标准
```
结果：
- ✅ 使用项目的 `react.md`
- ✅ 保留共享仓库的 `javascript.md`, `vue.md`, `java.md`, `php.md`

**范例 2: 完全覆盖 language-config.json**
```json
{
  "typescript": {
    "extensions": [".ts"],
    "prompt": "typescript.md"
  }
}
```
结果：
- ✅ 只支持 TypeScript
- ❌ 共享仓库的所有预设语言（JS/React/Vue/Java/PHP）全部失效

**范例 3: 使用 .ai-review-prompt.md**
```bash
# 你的项目
.ai-review-prompt.md  # 统一标准
```
结果：
- ✅ 所有文件都使用这个 prompt
- ❌ 忽略 `language-config.json` 和 `prompts/`

---

## 🚀 实际应用场景

### 场景 1: 标准 React 项目（无需自定义）

```yaml
# .gitlab-ci.yml
include:
  - project: 'hqxrd/ci-common'
    ref: main
    file: '/ai-review-baseline.yml'
```

✅ 直接使用，无需任何配置文件。系统会自动检测 `.jsx` / `.tsx` 并使用 React prompt。

---

### 场景 2: 多语言项目（Java + React）

**项目结构：**
```
项目/
├── src/
│   ├── main/java/          # Java 后端
│   └── webapp/             # React 前端
└── .gitlab-ci.yml
```

✅ 系统会自动检测 `.java` 和 `.jsx`，分别使用 Java 和 React 的 prompt 进行审查。

**AI 审查报告会显示：**
```markdown
## 🤖 AI 代码审查报告

### JAVA 审查标准
...

### REACT 审查标准
...
```

---

### 场景 3: 使用 Python 项目（需新增语言支持）

**步骤 1: 建立配置**
```bash
# 项目根目录/language-config.json
{
  "python": {
    "extensions": [".py"],
    "prompt": "python.md"
  }
}
```

**步骤 2: 建立 Prompt**
```bash
# 项目根目录/prompts/python.md
你是 Python 专家...
```

**步骤 3: 提交到 Git**
```bash
git add language-config.json prompts/
git commit -m "feat: 新增 Python AI 审查支持"
git push
```

✅ 之后所有 MR 都会自动使用 Python prompt 审查 `.py` 文件。

---

### 场景 4: 公司内部规范（自定义审查标准）

如果公司有特定编码规范，建立 `.ai-review-prompt.md`：

```markdown
你是 ABC 公司的代码审查专家。

## 公司编码规范
1. 禁止使用 `var`（只能用 `const` / `let`）
2. 禁止使用 `any` 类型（TypeScript）
3. 所有函数必须有 JSDoc 注释
4. API 错误必须使用统一的 ErrorHandler
5. 禁止 `console.log`（必须使用 logger）

请严格检查以上规范，任何违规都标注 🔴。
```

✅ AI 会根据公司规范进行审查，而不是通用的最佳实践。

---

## 💡 最佳实践

### 1. 团队共享语言配置

建议在共享仓库中维护团队常用的语言配置。

**当前支持的语言请参考：**
- 语言配置：[`language-config.json`](./language-config.json)
- Prompt 文件：[`prompts/`](./prompts/) 目录

### 2. 项目特定调整

只在需要时才在项目中覆盖配置，保持简洁。

### 3. Prompt 撰写技巧

- ✅ 具体列出审查重点
- ✅ 包含技术栈信息
- ✅ 明确输出格式
- ✅ 使用表情符号分级（🔴 🟡 🟢）
- ❌ 不要写太长（控制在 300 字内）

### 4. 测试自定义配置

建立测试 MR 验证配置是否生效：
1. 建立包含目标语言文件的 MR
2. 手动触发 `ai_code_review` job
3. 检查日志是否显示 `🔍 检测到语言: typescript` 或其他语言
4. 检查 AI 评论是否使用正确的审查标准

---

## ❓ 常见问题

### Q: 如何知道 AI 使用了哪个 prompt？

A: 查看 Pipeline 日志，会显示：
```
🔍 检测到语言: javascript, react
```

### Q: 可以混用多个自定义方式吗？

A: 可以，但遵循优先级：
- `.ai-review-prompt.md` 会覆盖所有其他配置
- 否则会合并 `language-config.json` 和 `prompts/`

### Q: 如何停用 AI 审查？

A: 移除 MR 的 `ai-review` 标签，或在 `.gitlab-ci.yml` 中注释掉 `include` 区块。

### Q: AI 审查失败会阻止 MR 合并吗？

A: 不会，`allow_failure: true` 确保审查失败不会影响 Pipeline。

### Q: 可以审查已合并的代码吗？

A: 不行，系统只在 MR 阶段触发，需要在合并前执行。

---

## 📚 进阶配置

### 自动触发条件

当前配置的触发条件（定义在 `core/rules.yml`）：

```yaml
.rules:ai-code-review:
  rules:
    # MR 包含 'ai-review' 标签时自动触发
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event" && $CI_MERGE_REQUEST_LABELS =~ /ai-review/'
      when: on_success

    # 目标分支为 release/* 时自动触发
    - if: '$CI_MERGE_REQUEST_TARGET_BRANCH_NAME =~ /^release\//'
      when: on_success
```

修改触发条件 `core/rules.yml` 或在项目中覆盖 `.rules:ai-code-review`。

---

## 🔗 相关资源

- [GitLab 版本兼容性](./GITLAB_COMPATIBILITY.md)
- [TypeScript ESM Import 规范说明](#typescript-esm-import-规范说明)

---

## 📘 TypeScript ESM Import 规范说明

### 为什么 TypeScript 文件中的 import 要使用 `.js` 扩展名？

本项目使用 TypeScript + ESM（ES Modules）模式开发。根据 **TypeScript 官方文档**和 **ECMAScript 规范**，在 TypeScript 源代码中必须使用 `.js` 扩展名进行导入。

#### 官方说明

> "When a file is considered an ES module, **relative import paths need full extensions** (e.g we have to write `import "./foo.js"` instead of `import "./foo"`)"
>
> "TypeScript can resolve to a `.ts` or `.d.ts` file **even if the module specifier explicitly uses a `.js` file extension**"
>
> — [TypeScript Documentation - ECMAScript Modules in Node.js](https://www.typescriptlang.org/docs/handbook/esm-node.html)

#### 核心原因

1. **ECMAScript 规范要求**：ES 模块标准要求 import 语句必须包含完整的文件扩展名
2. **Node.js/Bun 运行时需求**：运行时（Node.js、Bun）在解析 ESM 时需要明确的 `.js` 扩展名
3. **TypeScript 设计哲学**：TypeScript 只做类型检查和移除类型注解，不修改 import 路径

#### 代码示例

```typescript
// ✅ 正确写法
import { CONFIG } from '../config.js'
import type { MRInfo } from '../gitlab/types.js'

// ❌ 错误写法（TypeScript ESM 模式下会报错）
import { CONFIG } from '../config'
import type { MRInfo } from '../gitlab/types'
```

#### 官方参考资料

- [TypeScript: ECMAScript Modules in Node.js](https://www.typescriptlang.org/docs/handbook/esm-node.html)
- [TypeScript: Modules - Reference](https://www.typescriptlang.org/docs/handbook/modules/reference.html)
- [Stack Overflow: Why TypeScript requires .js extensions in ESM](https://stackoverflow.com/questions/62619058/appending-js-extension-on-relative-import-statements-during-typescript-compilat)

---

**最后更新**: 2025-11-24