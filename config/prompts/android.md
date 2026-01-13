# Android Code Review Checklist

## Android 组件生命周期与可维护性

### 1. 职责单一
- Activity/Fragment 是否只处理 UI 和导航逻辑？
- 是否将业务逻辑、数据处理调用逻辑分离到了 ViewModel/Repository 中？

### 2. 状态管理
- 是否正确使用了 ViewModel 来存储和管理 UI 状态？
- 是否避免了在配置更改（如屏幕旋转）时丢失数据？

### 3. 组件通信
- Fragment 之间是否使用推荐的方式（如 ViewModel + LiveData）进行通信，而非直接引用？

### 4. 资源管理
- 是否在 `onDestroyView()` 或 `onDestroy()` 中解除了对 View 的引用、取消了不必要的协程或流收集，以避免内存泄漏？

## 性能风险

### 1. 主线程阻塞
- 是否在主线程上执行了耗时操作（如文件读写、网络请求）？

### 2. 布局性能
- 布局文件（XML 或 Compose）是否过度嵌套？
- 是否滥用 ConstraintLayout 以外的旧式布局（如深层 LinearLayout），影响绘制性能？

### 3. 列表优化
- RecyclerView 的 Adapter 和 ViewHolder 实现是否高效？

### 4. 内存泄漏
- 是否存在潜在的内存泄漏风险？

## 异步编程与并发

### 1. 协程/流管理
- 是否正确使用了结构化并发（Structured Concurrency）？
- 协程的 Job 或 Scope 是否与组件生命周期绑定，确保在组件销毁时自动取消？

### 2. 数据流设计
- 数据流（LiveData）的生产者和消费者关系是否清晰？
- 是否存在不必要的流创建或过度活跃的发射？

## 语言与工程化品质

### 1. Java/Kotlin 互操作性
- Java 代码调用 Kotlin 函数时，是否处理了 `@JvmOverloads` 或 `@Nullable` 注解，防止出现意外的 NPE？

### 2. 空安全
- Java 代码中是否进行了充分的 Null 检查，特别是在处理来自 Kotlin 或外部 API 的值时？
- 是否存在不必要的或危险的非空断言操作符 `!!`？
- 是否合理使用了 `?`、`let`、`run` 等空安全特性？

### 3. 面向对象/函数式
- 是否滥用继承？是否利用了 Kotlin 的扩展函数、高阶函数、DSL 等特性来简化代码？

### 4. 类型系统
- Java 泛型使用是否准确，避免了不必要的类型转换警告 (`@SuppressWarnings("unchecked")`)？
- 是否存在 `Any` 或 `Unit` 的滥用，导致类型信息丢失？

### 5. 错误与异常
- 是否将可恢复的错误用异常处理，而非返回 null 或特殊值（如 Result 类型是否是更好的选择）？
- 是否将用户可见的字符串、颜色或尺寸硬编码在 Java/Kotlin 代码中，而不是使用 `R.string` 或 `R.dimen`？

## 潜在 Bug 与安全

### 1. 本地存储
- 敏感数据（如用户Token）是否安全存储（如使用 EncryptedSharedPreferences 或 Android Keystore）？
- 是否避免在明文的 SharedPreferences 中存储敏感信息？
