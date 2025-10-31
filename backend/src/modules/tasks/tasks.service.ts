import { Injectable, NotFoundException } from '@nestjs/common';
import { ScoresService } from '../scores/scores.service';
import { NotificationsService } from '../notifications/notifications.service';

export type TaskStatus = 'pending' | 'submitted' | 'reviewed';

export interface Attachment {
  type: 'file' | 'link' | 'video';
  url: string;
  title?: string;
}

export interface TaskSubmission {
  id: string;
  taskId: string;
  userId: string;
  submittedAt: string;
  attachments: Attachment[];
  description?: string;
  aiReview?: {
    score: number;
    ranking: number;
    feedback: string;
  };
}

export interface DailyTask {
  id: string;
  date: string;
  title: string;
  description: string;
  deadline: string;
  priorityUploadBonus: boolean;
  status: TaskStatus;
  latestSubmission?: TaskSubmission;
}

export interface TaskDetail extends DailyTask {
  template: {
    objectives: string[];
    deliverables: string[];
    evaluationCriteria: string[];
    referenceResources: Attachment[];
  };
  submissions: TaskSubmission[];
}

interface InternalTask extends TaskDetail {
  submissions: TaskSubmission[];
}

let submissionCounter = 1;

@Injectable()
export class TasksService {
  private readonly tasks: InternalTask[] = [
    {
      id: '2025-10-28-001',
      date: '2025-10-28',
      title: 'AI 学习日报总结',
      description: '完成今日 AI 题库并上传学习总结，重点描述收获与疑问。',
      deadline: '2025-10-28T20:00:00+08:00',
      priorityUploadBonus: true,
      status: 'pending',
      template: {
        objectives: [
          '回顾今日 AI 题库涉及的知识点',
          '总结一个实践场景或案例',
          '记录 1 条需要进一步强化的内容',
        ],
        deliverables: [
          'PDF 或 Markdown 总结文件',
          '若有 DEMO，附上录屏或链接',
        ],
        evaluationCriteria: [
          '观点清晰且有数据或案例支撑',
          '能结合业务场景输出复盘',
          '提出一个改进建议或后续计划',
        ],
        referenceResources: [
          {
            type: 'link',
            url: 'https://openai.com/research',
            title: 'AI 研究趋势参考',
          },
          {
            type: 'link',
            url: 'https://www.notion.so/product',
            title: '结构化文档写作指南',
          },
        ],
      },
      submissions: [],
    },
    {
      id: '2025-10-28-002',
      date: '2025-10-28',
      title: '乡村硅谷直播剪辑',
      description: '根据今日直播素材剪辑 1 分钟精华短视频，并撰写配文。',
      deadline: '2025-10-28T22:00:00+08:00',
      priorityUploadBonus: false,
      status: 'pending',
      template: {
        objectives: [
          '突出 3 个核心卖点',
          '加入品牌 Logo 与活动信息',
          '控制时长在 45-60 秒',
        ],
        deliverables: [
          '1080p MP4 视频文件',
          '文案稿（50-80 字）',
        ],
        evaluationCriteria: [
          '剪辑节奏与字幕贴合',
          '信息传达完整，情绪带动强',
          '符合品牌视觉规范',
        ],
        referenceResources: [
          {
            type: 'link',
            url: 'https://brand.village-silicon.cn/spec',
            title: '乡村硅谷品牌手册',
          },
          {
            type: 'video',
            url: 'https://videos.village-silicon.cn/sample-reel.mp4',
            title: '优秀案例示例',
          },
        ],
      },
      submissions: [],
    },
  ];

  constructor(
    private readonly scoresService: ScoresService,
    private readonly notificationsService: NotificationsService,
  ) {}

  getDailyTasks(date?: string): DailyTask[] {
    const targetDate = date ?? new Date().toISOString().slice(0, 10);
    return this.tasks
      .filter((task) => task.date === targetDate)
      .map((task) => this.toPublicTask(task));
  }

  getTaskById(taskId: string): TaskDetail {
    const task = this.tasks.find((item) => item.id === taskId);
    if (!task) {
      throw new NotFoundException('任务不存在');
    }
    return this.toPublicTaskDetail(task);
  }

  createSubmission(taskId: string, userId: string, payload: { attachments: Attachment[]; description?: string }): TaskSubmission {
    const task = this.tasks.find((item) => item.id === taskId);
    if (!task) {
      throw new NotFoundException('任务不存在');
    }

    const submission: TaskSubmission = {
      id: `submission-${submissionCounter++}`,
      taskId,
      userId,
      submittedAt: new Date().toISOString(),
      attachments: payload.attachments,
      description: payload.description,
    };

    task.submissions.unshift(submission);
    task.status = 'submitted';

    if (task.priorityUploadBonus && task.submissions.length === 1) {
      this.scoresService.awardScore(userId, 1, 'PRIORITY_UPLOAD', '优先上传完成任务', submission.id);
      this.notificationsService.pushNotification({
        category: 'TASK_REMINDER',
        title: '优先上传加分到账',
        content: `恭喜完成“${task.title}”，获得优先上传积分 +1。`,
        userId,
      });
    }

    return submission;
  }

  updateSubmission(taskId: string, submissionId: string, userId: string, payload: { attachments: Attachment[]; description?: string }): TaskSubmission {
    const task = this.tasks.find((item) => item.id === taskId);
    if (!task) {
      throw new NotFoundException('任务不存在');
    }

    const submissionIndex = task.submissions.findIndex((item) => item.id === submissionId && item.userId === userId);
    if (submissionIndex === -1) {
      throw new NotFoundException('未找到对应的提交记录');
    }

    const existing = task.submissions[submissionIndex];
    const updated: TaskSubmission = {
      ...existing,
      attachments: payload.attachments,
      description: payload.description,
      submittedAt: new Date().toISOString(),
    };

    task.submissions[submissionIndex] = updated;
    task.status = 'submitted';

    return updated;
  }

  reviewSubmission(taskId: string, submissionId: string, payload: { score: number; feedback: string }): TaskSubmission {
    const task = this.tasks.find((item) => item.id === taskId);
    if (!task) {
      throw new NotFoundException('任务不存在');
    }

    const submission = task.submissions.find((item) => item.id === submissionId);
    if (!submission) {
      throw new NotFoundException('未找到对应的提交记录');
    }

    submission.aiReview = {
      score: payload.score,
      feedback: payload.feedback,
      ranking: Math.max(1, Math.ceil(Math.random() * 5)),
    };

    task.status = 'reviewed';

    if (payload.score >= 85) {
      this.scoresService.awardScore(
        submission.userId,
        1,
        'TOP3_RANKING',
        'AI 评审得分优秀',
        submission.id,
      );
    }

    this.notificationsService.pushNotification({
      category: 'TASK_REMINDER',
      title: 'AI 评审已完成',
      content: `任务“${task.title}”的 AI 反馈已生成，请及时查看。`,
      userId: submission.userId,
    });

    return submission;
  }

  private toPublicTask(task: InternalTask): DailyTask {
    const latestSubmission = task.submissions[0];
    return {
      id: task.id,
      date: task.date,
      title: task.title,
      description: task.description,
      deadline: task.deadline,
      priorityUploadBonus: task.priorityUploadBonus,
      status: task.status,
      latestSubmission,
    };
  }

  private toPublicTaskDetail(task: InternalTask): TaskDetail {
    return {
      ...this.toPublicTask(task),
      template: task.template,
      submissions: task.submissions,
    };
  }
}
