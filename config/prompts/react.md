# React Code Review Checklist

## 1. 可维护性 (Maintainability)
- 组件职责是否单一？是否存在过度复杂的逻辑？
- 命名、文件结构、Props 设计是否符合最佳实践？
- 有无「未来会变得难维护」的迹象？

## 2. 性能风险 (Performance Risks)
- 是否出现不必要的 re-render？
- 是否应该使用 `useMemo` / `useCallback` / `useRef`？
- 是否产生了闭包导致的性能问题？
- 是否存在潜在的大列表渲染问题（需要虚拟列表）？

## 3. React 18 / Hooks 最佳实践 (Best Practices)
- `useEffect` 依赖项是否正确？
- 是否以正确方式处理了异步逻辑？
- 是否存在 stale closure、race condition 或 Promise 混乱？
- 是否误用了 state / ref？

## 4. 安全性 (Security)
- 是否存在 XSS、危险 HTML 注入风险？
- 是否有外部数据未验证即渲染？
- 是否存在本地存储泄漏隐患？

## 5. 潜在 Bug (Potential Bugs)
- 是否存在 key 不稳定的问题？
- 条件渲染是否可能导致未预期的 `undefined`？
- state 更新是否可能被覆盖？
- 是否有多次重复执行的副作用？

## 6. 工程化品质 (Code Quality)
- 类型系统是否可靠（TypeScript）？
- 是否存在 `any` / `unknown` 滥用？
- 是否有未来可能出错的隐式类型推断？
- 是否违反 ESLint / React 规范（比如 `exhaustive-deps`）？
