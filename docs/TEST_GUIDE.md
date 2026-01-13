# 🧪 前端 Playwright 冒烟测试指南

本页仅介绍 `frontend-playwright-smoke.yml` 的使用方式。

## ⚡ 快速使用
在项目的 `.gitlab-ci.yml` 中 include：

```yaml
include:
  - project: 'hqxrd/ci-common'
    ref: main
    file: '/frontend-playwright-smoke.yml'
```

然后定义作业并继承基础模板：
```yaml
smoke_tests:
  stage: test
  extends: .frontend_smoke_test_base
  variables:
    SMOKE_TEST_SCRIPT: "test:smoke"  # 可覆盖
  rules:
    - if: '$CI_PIPELINE_SOURCE == "merge_request_event"'
      when: on_success
```

## 🧩 默认行为与变量
- 基础作业：`.frontend_smoke_test_base`
- 镜像：`mcr.microsoft.com/playwright:v1.49.1-noble`
- 默认变量：
  - `SMOKE_TEST_SCRIPT`：`test:smoke:ci`
  - `SMOKE_APP_HOST` / `SMOKE_APP_PORT`
  - `PNPM_STORE_DIR`、`PLAYWRIGHT_BROWSERS_PATH`
- 缓存：`pnpm` 与 Playwright 浏览器目录
- 流程：安装 pnpm → `pnpm install` → `pnpm build` → `pnpm preview`（后台）→ 设置 `BASE_URL` → 执行冒烟测试，生成 JUnit 与 Playwright 报告

## 🔧 可自定义项
- 覆盖 `SMOKE_TEST_SCRIPT`（如改为 `test:smoke` 或自定义命令）
- 覆盖 host/port 以匹配项目预览配置
- 在 job 中添加额外步骤（如环境检测、前置检查）