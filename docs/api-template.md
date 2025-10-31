# API & 数据结构示例模板

本模板用于指导后续开发 API 接口、数据结构与业务流程的详细文档编写，可在 `docs/` 目录中复制扩展。

## 1. 接口定义规范

- **命名规则**：RESTful 风格，资源使用复数，动词放入 HTTP 方法。
- **版本控制**：`/api/v1/...`，重大变更升级版本。
- **认证方式**：默认使用 Bearer Token（JWT），必要时支持 Session / SSO。
- **响应格式**：统一使用 `{ code, message, data }` 结构，`code=0` 表示成功。
- **分页规范**：使用 `page`（从 1 开始）与 `pageSize`，响应中返回 `total`、`pages`。

## 2. 示例接口

### 2.1 获取当日任务列表

- **Method**：`GET`
- **URL**：`/api/v1/tasks/daily`
- **Headers**：`Authorization: Bearer <token>`
- **Query 参数**：
  - `date` *(optional)*：ISO 日期字符串，不传则取当天。

**响应：**

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "taskId": "2025-10-27-001",
      "title": "AI 学习打卡",
      "description": "完成今日 AI 题库并上传总结",
      "deadline": "2025-10-27T20:00:00+08:00",
      "priorityUploadBonus": true,
      "status": "pending", // pending | submitted | reviewed
      "aiReview": {
        "score": null,
        "feedback": null,
        "ranking": null
      }
    }
  ]
}
```

**错误码示例：**

- `401` 未登录或 token 过期。
- `500` 服务异常。

### 2.2 提交任务成果

- **Method**：`POST`
- **URL**：`/api/v1/tasks/{taskId}/submit`

**请求体：**

```json
{
  "attachments": [
    {
      "type": "file",
      "url": "https://oss.example.com/uploads/abc.pdf",
      "title": "项目文档"
    }
  ],
  "description": "今日完成情况说明"
}
```

**成功响应：**`202` 接受处理，返回异步审查任务 ID。

**异步通知：**AI 审查完成后，通过 Webhook/通知中心推送评分结果。

### 2.3 获取积分流水

- **Method**：`GET`
- **URL**：`/api/v1/scores/history`
- **Query**：`page`, `pageSize`, `from`, `to`

**响应数据：**

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "page": 1,
    "pageSize": 10,
    "total": 42,
    "records": [
      {
        "id": "score_0001",
        "change": 1,
        "reason": "PRIORITY_UPLOAD",
        "description": "优先上传加分",
        "relatedId": "submission_123",
        "createdAt": "2025-10-27T09:15:00+08:00"
      }
    ]
  }
}
```

### 2.4 错题纠正提交

- **Method**：`POST`
- **URL**：`/api/v1/quiz/wrong-book/{wrongId}/fix`

**请求体：**

```json
{
  "correctionText": "正确答案应为 B，因为...",
  "attachmentUrl": "https://oss.example.com/corrections/xyz.mp4"
}
```

**响应：**成功返回最新错题状态、是否获得加分。

## 3. 事件与积分枚举

**ScoreReason：**

- `PRIORITY_UPLOAD`
- `TOP3_RANKING`
- `QUIZ_PASS`
- `FIX_ON_TIME`
- `NO_SUBMISSION`
- `OVERDUE_SUBMISSION`
- `WRONG_ACCUMULATION`
- `MANUAL_ADJUST`

**NotificationCategory：**

- `TASK_REMINDER`
- `QUIZ_REMINDER`
- `WRONG_BOOK_DEADLINE`
- `LEADERBOARD_UPDATE`
- `MEDAL_GRANTED`

## 4. 数据库表模板

```sql
CREATE TABLE task_submissions (
    id              VARCHAR(36) PRIMARY KEY,
    task_id         VARCHAR(36) NOT NULL,
    user_id         VARCHAR(36) NOT NULL,
    submitted_at    TIMESTAMP WITH TIME ZONE NOT NULL,
    file_url        TEXT,
    description     TEXT,
    ai_score        NUMERIC(5,2),
    ai_feedback     TEXT,
    ranking         INTEGER,
    review_status   VARCHAR(20) DEFAULT 'pending',
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE score_history (
    id              VARCHAR(36) PRIMARY KEY,
    user_id         VARCHAR(36) NOT NULL,
    change          INTEGER NOT NULL,
    reason          VARCHAR(32) NOT NULL,
    related_id      VARCHAR(36),
    operator_id     VARCHAR(36),
    metadata        JSONB,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 5. 前端组件状态示例

```ts
interface DailyTask {
  taskId: string;
  title: string;
  description: string;
  deadline: string;
  status: 'pending' | 'submitted' | 'reviewed';
  priorityUploadBonus: boolean;
  aiReview?: {
    score: number | null;
    feedback: string | null;
    ranking: number | null;
  };
}

interface ScoreRecord {
  id: string;
  change: number;
  reason: ScoreReason;
  description: string;
  relatedId?: string;
  createdAt: string;
}
```

## 6. 日志与监控指标建议

- 关键日志字段：用户 ID、操作类型、目标资源、耗时、AI 请求 ID。
- 监控指标：
  - API QPS、响应时间、错误率。
  - AI 审查耗时、成功率、人工复核比例。
  - 每日活跃用户数、任务完成率、错题纠正率。
- 报警阈值：根据基准值设置邮件/企业微信告警。

---

可在此模板基础上继续扩展更多接口、业务流程、状态机图或时序图等内容。
