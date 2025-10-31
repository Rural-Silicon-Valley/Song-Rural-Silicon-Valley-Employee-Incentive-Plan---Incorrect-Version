# 员工激励平台图示集

## 1. ER 图 (核心数据模型)

```mermaid
erDiagram
    USER ||--o{ TASK_SUBMISSION : "提交"
    USER ||--o{ QUIZ_ASSIGNMENT : "答题"
    USER ||--o{ SCORE_HISTORY : "积分流水"
    USER ||--o{ MEDAL_RECORD : "勋章记录"
    USER ||--o{ NOTIFICATION : "接收"

    TASK_TEMPLATE ||--o{ DAILY_TASK : "派生"
    DAILY_TASK ||--o{ TASK_SUBMISSION : "对应"
    TASK_SUBMISSION ||--|| AI_REVIEW_LOG : "生成"

    QUIZ_QUESTION ||--o{ QUIZ_ASSIGNMENT : "发放"
    QUIZ_ASSIGNMENT ||--o{ WRONG_NOTE : "触发"

    MEDAL ||--o{ MEDAL_RECORD : "被领取"
    LEADERBOARD ||--o{ LEADERBOARD_ENTRY : "包含"

    USER {
        string id PK
        string username
        string role
        string signature
        int current_score
        datetime created_at
    }
    DAILY_TASK {
        string id PK
        string task_template_id FK
        date task_date
        string status
        datetime published_at
    }
    TASK_SUBMISSION {
        string id PK
        string task_id FK
        string user_id FK
        datetime submitted_at
        string file_url
        text description
        decimal ai_score
        int ranking
    }
    QUIZ_ASSIGNMENT {
        string id PK
        string user_id FK
        string question_id FK
        date assigned_date
        boolean is_correct
        datetime submitted_at
        datetime fix_deadline
        string fix_status
    }
    WRONG_NOTE {
        string id PK
        string assignment_id FK
        string explanation_url
        datetime created_at
        datetime fixed_at
    }
```

### 1.1 关系说明

- `USER` 与 `TASK_SUBMISSION` 为一对多，记录员工的任务提交情况。
- `TASK_TEMPLATE` 派生 `DAILY_TASK`，支持模板化任务发布。
- `QUIZ_ASSIGNMENT` 是每日题目的个体化实例，错误时生成 `WRONG_NOTE`。
- `SCORE_HISTORY`、`MEDAL_RECORD`、`NOTIFICATION` 均以 `USER` 为外键，追踪积分、勋章及通知。
- `AI_REVIEW_LOG` 与 `TASK_SUBMISSION` 一对一，记录 AI 审查结果与提示词快照。

## 2. 核心流程图

### 2.1 每日任务 & 积分流水

```mermaid
flowchart TD
    A[生成每日任务] --> B[推送任务通知]
    B --> C{员工提交?}
    C -- 否 --> D[截止时间到] --> E[扣分: 未提交]
    C -- 是 --> F[记录提交]
    F --> G[判定是否优先上传]
    G -->|是| H[积分+1]
    G -->|否| I[等待AI审查]
    F --> I
    I --> J[AI 评分和点评]
    J --> K[更新排行榜]
    K --> L[前三名+1分]
    L --> M[写入积分流水]
    E --> M
    M --> N[刷新周榜/积分封顶校验]
```

### 2.2 错题纠正闭环

```mermaid
flowchart TD
    QA[每日题目派发] --> QB[员工答题]
    QB --> QC{是否正确?}
    QC -- 是 --> QD[记录正确率]
    QD --> QE[达标+1分]
    QC -- 否 --> QF[写入错题本]
    QF --> QG[生成AI讲解(文+视频)]
    QG --> QH[推送纠错提醒]
    QH --> QI{在截止前纠错?}
    QI -- 是 --> QJ[更新为已纠正]
    QJ --> QK[积分+0.5]
    QI -- 否 --> QL[扣分并标记逾期]
    QK --> QM[更新错题统计]
    QL --> QM
    QM --> QN[知识点分析与复习建议]
```

## 3. 页面线框概要

> 以下为核心页面的线框文字说明，可作为 UI 原型工具 (Figma、Axure) 的输入草稿。

### 3.1 员工端首页（Dashboard）

- 顶部导航：Logo、积分概览、个人头像入口。
- 主区域分为三列：
  - 左列：今日任务卡片（标题、截止时间、上传按钮、进度条）。
  - 中列：AI 题目入口（答题进度环、进入答题按钮、错题提醒）。
  - 右列：即时积分榜（Top 5）与今日加扣分流水预览。
- 底部：勋章陈列条、系统公告、快捷入口（错题本、积分中心、奖励申请）。

### 3.2 任务详情页

- Header：任务标题、发布日期、积分规则提示。
- 左侧主面板：任务说明、附件列表、提交表单（文件上传、链接、备注）。
- 右侧侧边栏：
  - AI 审查状态（待审/评分/人工复核）。
  - 评分结果卡片（分数、点评、改进建议）。
  - 历史提交记录时间轴。

### 3.3 错题本页

- 顶部筛选：知识点标签、多选状态（待纠正/已纠正/逾期）。
- 主列表：卡片显示题干摘要、AI 讲解入口、纠错截止倒计时。
- 详情抽屉：
  - 题目完整内容、原答案、员工作答。
  - AI 讲解（文字 + 视频播放区域）。
  - 纠错提交表单与历史纠错记录。

### 3.4 管理员后台概览

- 左侧菜单：任务管理、题库管理、积分策略、勋章配置、运营数据。
- 仪表盘：
  - 当日活跃用户、任务完成率、平均 AI 评分。
  - 错题纠正进度条、积分分布热力图。
- 快捷卡片：一键生成任务、导入题库、配置通知模板。

## 4. 用例图

```mermaid
usecaseDiagram
  actor Employee as 员工
  actor Manager as 管理员
  actor Reviewer as 审核员
  actor AISystem as AI服务

  员工 --> (查看每日任务)
  员工 --> (上传任务成果)
  员工 --> (完成AI题目)
  员工 --> (查看错题本)
  员工 --> (申请勋章奖励)

  管理员 --> (配置任务与题库)
  管理员 --> (调整积分策略)
  管理员 --> (审核奖励申请)

  审核员 --> (复核AI评分)

  (上传任务成果) ..> (触发AI审查) : <<include>>
  AISystem -- (触发AI审查)
  AISystem -- (生成错题讲解)

  (完成AI题目) ..> (生成错题讲解) : <<extend>>
```

## 5. 时序图示例

### 5.1 任务提交与审查时序

```mermaid
sequenceDiagram
  participant U as User
  participant FE as Web前端
  participant API as 后端API
  participant Queue as 消息队列
  participant AI as AI服务
  participant Score as 积分服务

  U->>FE: 上传任务资料
  FE->>API: POST /tasks/{id}/submit
  API->>API: 保存提交记录
  API->>Queue: 推送审查任务
  API-->>FE: 202 Accepted + 提交ID
  Queue->>AI: 调用审查接口
  AI-->>Queue: 返回评分与反馈
  Queue->>API: 回写AI结果
  API->>Score: 计算积分(优先上传/排名)
  Score-->>API: 返回积分变动
  API-->>FE: 推送通知 (WebSocket/轮询)
```

### 5.2 错题纠正时序

```mermaid
sequenceDiagram
  participant U as User
  participant FE as Web前端
  participant API as 后端API
  participant AI as AI服务
  participant Score as 积分服务

  API->>U: 推送错题提醒
  U->>FE: 打开错题讲解
  FE->>API: GET /quiz/wrong-book
  API-->>FE: 返回错题与讲解
  U->>FE: 提交纠正内容
  FE->>API: POST /quiz/wrong-book/{id}/fix
  API->>AI: 可选二次验证解析
  API->>Score: 计算纠正积分
  Score-->>API: 返回积分变动
  API-->>FE: 更新错题状态
```

## 6. Figma 组件拆分建议

### 6.1 设计系统层级

1. **Foundation**：颜色、字体、间距、阴影、圆角、图标。
2. **Atoms**：按钮（主/次/禁用）、输入框、选择器、标签、进度条、状态徽章。
3. **Molecules**：
   - 任务卡片（包含标题、截止时间、按钮、状态条）。
   - 积分统计小组件（积分值、趋势箭头、说明）。
   - 错题卡片（题干摘要、倒计时、纠错按钮）。
4. **Organisms**：
   - Dashboard 卡片组（任务、积分、排行榜组合）。
   - 提交表单（上传组件、描述输入、提交按钮）。
   - AI 评分结果面板（分数、点评、建议）。
   - 错题详情抽屉（题目、AI讲解、纠错历史）。
5. **Templates**：
   - 全局 Layout（头部导航 + 侧边栏 + 主内容）。
   - 管理后台多卡片仪表盘布局。
   - 移动端适配布局（折叠导航、滑动卡片）。
6. **Pages**：导出为员工端首页、任务详情、错题本、管理员后台等完整页面。

### 6.2 命名与变量建议

- 颜色命名示例：`--color-primary-500`、`--color-success-400`、`--color-neutral-200`。
- 排版：标题组件 (`Heading/H1`~`H4`)、正文 (`Body/Regular`)、标签 (`Label/Small`)。
- 间距：使用 `Spacing/4`、`Spacing/8` 统一间隔。
- 组件命名：`Card/Task`, `Widget/Score`, `Modal/SubmissionHistory`，便于协作搜索。
- 状态控件使用 Variant：如按钮组件含 `Variant: { State: [Default, Hover, Loading], Size: [S, M, L] }`。

### 6.3 交互规范提示

- 提交上传按钮提供 Loading、成功反馈、错误提示三种状态。
- 列表卡片支持 Hover 展示二级操作（如查看详情、立即纠错）。
- 移动端按钮区固定底栏，便于提交操作。
- 提醒类组件提供颜色编码（如逾期为红色、即将到期为橙色）。

---

可将本文件导入支持 Mermaid 的工具生成 SVG，并依据组件拆分清单在 Figma 中建立设计系统库。

## 7. 数据流图（DFD）

```mermaid
flowchart LR
  subgraph Users
    E[员工]
    M[管理员]
    R[审核员]
  end

  E -->|提交| FE[前端 Web]
  M -->|配置| FE
  R -->|复核| FE

  FE --> API[后端 API 层]
  API --> DB[(关系数据库)]
  API --> Cache[(Redis 缓存)]
  API --> MQ[(消息队列)]

  MQ --> AI[AI 服务]
  AI --> MQ
  MQ --> API

  API --> Noti[通知服务]
  Noti --> E
  Noti --> M

  API --> BI[报表分析]
  BI --> M
```

## 8. 状态机图示例

### 8.1 每日任务状态机

```mermaid
stateDiagram-v2
  [*] --> 未发布
  未发布 --> 已发布: 定时任务触发
  已发布 --> 已提交: 员工完成上传
  已提交 --> 已审查: AI 审查完成
  已审查 --> 人工复核: 评分被退回/申诉
  人工复核 --> 已审查: 复核完成
  已审查 --> 已归档: 周期结束
  已发布 --> 逾期未提交: 截止时间到
  逾期未提交 --> 已归档
```

### 8.2 错题纠正状态机

```mermaid
stateDiagram-v2
  [*] --> 待纠正
  待纠正 --> 纠正中: 用户提交初稿
  纠正中 --> 已纠正: 审核通过
  纠正中 --> 待补充: 重新提交
  待补充 --> 纠正中
  待纠正 --> 已逾期: 超过截止日
  已逾期 --> [*]
  已纠正 --> [*]
```

---

如需进一步转换为可视化线框，可将上述结构导入 Figma、MockingBot 等工具快速搭建原型。
