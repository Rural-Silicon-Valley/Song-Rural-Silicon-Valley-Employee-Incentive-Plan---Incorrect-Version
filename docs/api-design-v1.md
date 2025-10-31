# API 设计 v1

本文档梳理第一阶段需要实现的后端接口与数据契约，覆盖首页、每日任务、AI 题库、积分与排行榜等核心页面，确保前端每个模块均可调用真实数据。

## 1. 统一约定

- **基础路径**：`/api/v1`
- **响应格式**：

  ```json
  {
    "code": 0,
    "message": "success",
    "data": {}
  }
  ```

- **错误码**：`code != 0` 表示失败；同时返回 `httpStatus`。
- **认证**：后续接入 JWT，当前阶段允许匿名请求模拟登录用户 `userId = "demo-user"`。
- **时区**：所有时间使用 ISO8601 且默认 `+08:00`。
- **分页**：统一使用 `page`（>=1）、`pageSize`（默认 10，最大 50），响应带 `total`。

## 2. 首页数据

首页展示需要以下接口：

| 模块 | 方法 | 路径 | 说明 |
| --- | --- | --- | --- |
| Summary | GET | `/dashboard/summary` | 当前积分、AI 题库待答数量、今日任务数 |
| Quick Links | GET | `/dashboard/quick-links` | 常用入口卡片 |
| Landing Content | GET | `/dashboard/landing-content` | Hero、功能亮点、流程、CTA 文案 |
| 今日公告 | GET | `/dashboard/announcements` | 跑马灯/公告栏 |
| 近期动态 | GET | `/dashboard/activity-feed` | 最近任务、积分、题库动作 |

### 2.1 公告 & 动态数据结构

```ts
interface Announcement {
  id: string;
  title: string;
  content: string;
  publishedAt: string;
  pinned: boolean;
}

interface ActivityItem {
  id: string;
  type: 'task' | 'quiz' | 'score' | 'medal';
  title: string;
  description: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
}
```

## 3. 每日任务模块

| 模块 | 方法 | 路径 | 描述 |
| --- | --- | --- | --- |
| 获取今日任务列表 | GET | `/tasks/daily` | 支持按 `date` 查询，默认当天 |
| 获取任务详情 | GET | `/tasks/{taskId}` | 包含模板、提交记录、AI 评价 |
| 提交成果 | POST | `/tasks/{taskId}/submissions` | 上传文件/链接与说明 |
| 更新提交（重新上传） | PUT | `/tasks/{taskId}/submissions/{submissionId}` | 再次提交或补充说明 |
| 模拟触发 AI 评审 | POST | `/tasks/{taskId}/submissions/{submissionId}/review` | 当前阶段返回固定 AI 反馈 |

### 3.1 数据模型

```ts
interface DailyTask {
  id: string;
  title: string;
  description: string;
  deadline: string;
  priorityUploadBonus: boolean;
  status: 'pending' | 'submitted' | 'reviewed';
  latestSubmission?: TaskSubmission;
}

interface TaskSubmission {
  id: string;
  taskId: string;
  submittedAt: string;
  attachments: Attachment[];
  description?: string;
  aiReview?: {
    score: number;
    ranking: number;
    feedback: string;
  };
}

interface Attachment {
  type: 'file' | 'link' | 'video';
  url: string;
  title?: string;
}
```

## 4. AI 题库模块

| 模块 | 方法 | 路径 | 描述 |
| --- | --- | --- | --- |
| 获取今日题目 | GET | `/quiz/daily` | 默认 5 题，返回选择题/判断题等 |
| 提交答案 | POST | `/quiz/daily/{questionId}/answer` | 同步返回对错、解析 |
| 获取错题本 | GET | `/quiz/wrong-book` | 支持状态筛选 `status=pending\|fixed\|expired` |
| 提交错题纠正 | POST | `/quiz/wrong-book/{wrongId}/fix` | 返回最新状态与积分变化 |

### 4.1 数据模型

```ts
interface DailyQuizItem {
  id: string;
  type: 'single' | 'multiple' | 'true_false';
  stem: string;
  options: Array<{ key: string; label: string }>;
  knowledgeTags: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'pending' | 'answered';
  submittedAnswer?: string[];
  isCorrect?: boolean;
  explanation?: string;
}

interface WrongBookItem {
  id: string;
  questionId: string;
  stem: string;
  submittedAnswer: string[];
  correctAnswer: string[];
  explanation: string;
  fixDeadline: string;
  status: 'pending' | 'fixed' | 'expired';
  lastUpdateAt: string;
}
```

## 5. 积分与排行榜

| 模块 | 方法 | 路径 | 描述 |
| --- | --- | --- | --- |
| 获取积分概览 | GET | `/scores/summary` | 当前积分、周榜排名、勋章数量 |
| 积分流水 | GET | `/scores/history` | 支持分页、类型筛选 `reason` |
| 周榜排行榜 | GET | `/scores/leaderboard` | 返回前 10 名及本人排名 |
| 勋章列表 | GET | `/scores/medals` | 已获得与可解锁勋章 |

### 5.1 数据模型

```ts
interface ScoreSummary {
  currentScore: number;
  weeklyRank: number | null;
  weeklyProgress: number; // 本周累计积分
  medalCount: number;
}

interface ScoreRecord {
  id: string;
  change: number;
  reason: 'PRIORITY_UPLOAD' | 'TOP3_RANKING' | 'QUIZ_PASS' | 'FIX_ON_TIME' | 'MANUAL_ADJUST';
  description: string;
  relatedId?: string;
  createdAt: string;
}

interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  score: number;
  avatarUrl?: string;
  trend: 'up' | 'down' | 'stable';
}

interface Medal {
  id: string;
  name: string;
  description: string;
  requirement: string;
  obtainedAt?: string;
}
```

## 6. 通知与消息

| 模块 | 方法 | 路径 | 描述 |
| --- | --- | --- | --- |
| 通知列表 | GET | `/notifications` | 分页返回站内通知 |
| 标记已读 | POST | `/notifications/{notificationId}/read` | 更新 `readAt` 时间 |

```ts
interface NotificationItem {
  id: string;
  category: 'TASK_REMINDER' | 'QUIZ_REMINDER' | 'WRONG_BOOK_DEADLINE' | 'LEADERBOARD_UPDATE' | 'MEDAL_GRANTED';
  title: string;
  content: string;
  createdAt: string;
  readAt?: string;
  metadata?: Record<string, unknown>;
}
```

## 7. 权限与用户信息

短期可通过 mock 用户信息接口提供前端展示：

| 模块 | 方法 | 路径 | 描述 |
| --- | --- | --- | --- |
| 当前用户信息 | GET | `/users/me` | 返回姓名、角色、头像、积分摘要 |

```ts
interface CurrentUser {
  id: string;
  name: string;
  role: 'member' | 'reviewer' | 'admin';
  avatarUrl?: string;
  signature?: string;
  scoreSummary: ScoreSummary;
}
```

## 8. 后续扩展

- **管理员接口**：任务模板管理、题库管理、积分策略配置，后续补充。
- **上传支持**：当前阶段可返回固定的 OSS/本地存储 URL，后续接入实际存储服务。
- **实时事件**：未来可通过 SSE/WebSocket 推送积分或AI评审结果。
- **国际化**：数据结构保留英文键名，便于后续多语言处理。

---

该设计用于指导 Todo #3 的开发工作，实际实现中可先返回静态模拟数据，后续再接入数据库或外部系统。
