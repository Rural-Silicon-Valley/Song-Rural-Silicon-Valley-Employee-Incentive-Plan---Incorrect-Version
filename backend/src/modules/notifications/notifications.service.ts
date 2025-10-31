import { Injectable } from '@nestjs/common';

export type NotificationCategory =
  | 'TASK_REMINDER'
  | 'QUIZ_REMINDER'
  | 'WRONG_BOOK_DEADLINE'
  | 'LEADERBOARD_UPDATE'
  | 'MEDAL_GRANTED';

export interface NotificationItem {
  id: string;
  userId: string;
  category: NotificationCategory;
  title: string;
  content: string;
  createdAt: string;
  readAt?: string;
  metadata?: Record<string, unknown>;
}

export interface NotificationCreateInput {
  userId: string;
  category: NotificationCategory;
  title: string;
  content: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class NotificationsService {
  private notifications: NotificationItem[] = [
    {
      id: 'notice-001',
      userId: 'demo-user',
      category: 'TASK_REMINDER',
      title: '今日任务已发布',
      content: '别忘了在 20:00 前提交《AI 学习日报总结》。',
      createdAt: '2025-10-28T08:30:00+08:00',
    },
    {
      id: 'notice-002',
      userId: 'demo-user',
      category: 'QUIZ_REMINDER',
      title: 'AI 题库 5 题待完成',
      content: '今日题库解锁新知识点，完成即可获得 +1 积分。',
      createdAt: '2025-10-28T09:00:00+08:00',
    },
  ];

  private counter = this.notifications.length + 1;

  getNotifications(userId: string, page = 1, pageSize = 10) {
    const items = this.notifications.filter((item) => item.userId === userId);
    const total = items.length;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    return {
      total,
      page,
      pageSize,
      records: items.slice(start, end),
    };
  }

  markAsRead(userId: string, notificationId: string): NotificationItem | undefined {
    const target = this.notifications.find(
      (item) => item.userId === userId && item.id === notificationId,
    );

    if (target) {
      target.readAt = new Date().toISOString();
    }

    return target;
  }

  pushNotification(payload: NotificationCreateInput): NotificationItem {
    const notification: NotificationItem = {
      ...payload,
      id: `notice-${this.counter.toString().padStart(3, '0')}`,
      createdAt: new Date().toISOString(),
    };

    this.notifications.unshift(notification);
    return notification;
  }
}
