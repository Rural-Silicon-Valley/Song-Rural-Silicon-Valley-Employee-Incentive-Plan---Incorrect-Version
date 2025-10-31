import { Injectable } from '@nestjs/common';

export type ScoreReason =
  | 'PRIORITY_UPLOAD'
  | 'TOP3_RANKING'
  | 'QUIZ_PASS'
  | 'FIX_ON_TIME'
  | 'MANUAL_ADJUST';

export interface ScoreRecord {
  id: string;
  userId: string;
  change: number;
  reason: ScoreReason;
  description: string;
  relatedId?: string;
  createdAt: string;
}

export interface ScoreSummary {
  userId: string;
  currentScore: number;
  weeklyRank: number | null;
  weeklyProgress: number;
  medalCount: number;
}

@Injectable()
export class ScoresService {
  private scoreSummaries: ScoreSummary[] = [
    {
      userId: 'demo-user',
      currentScore: 12,
      weeklyRank: 3,
      weeklyProgress: 9,
      medalCount: 5,
    },
  ];

  private scoreHistory: ScoreRecord[] = [
    {
      id: 'score-001',
      userId: 'demo-user',
      change: +1,
      reason: 'PRIORITY_UPLOAD',
      description: '优先上传完成《AI 学习日报总结》',
      relatedId: 'submission-001',
      createdAt: '2025-10-27T20:15:00+08:00',
    },
    {
      id: 'score-002',
      userId: 'demo-user',
      change: +1,
      reason: 'QUIZ_PASS',
      description: 'AI 题库正确率 >= 80%',
      relatedId: 'quiz-2025-10-27',
      createdAt: '2025-10-27T21:05:00+08:00',
    },
    {
      id: 'score-003',
      userId: 'demo-user',
      change: -1,
      reason: 'MANUAL_ADJUST',
      description: '管理员调整积分（演示用途）',
      createdAt: '2025-10-26T18:00:00+08:00',
    },
  ];

  private leaderboard = Array.from({ length: 10 }).map((_, index) => ({
    rank: index + 1,
    userId: `user-${index + 1}`,
    userName: ['杨超', '梁星宇', '李晨曦', '周子涵', '赵一然', '钱沛', '孙婧', '周安琪', '吴恬', '郑语宸'][index],
    score: 20 - index,
    avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${index + 1}`,
    trend: index % 3 === 0 ? 'up' : index % 3 === 1 ? 'down' : 'stable',
  }));

  private medals = [
    {
      id: 'medal-001',
      name: '早鸟冲锋奖',
      description: '连续 5 天优先上传',
      requirement: '累计获得 5 次优先上传积分',
      obtainedAt: '2025-10-21T08:00:00+08:00',
    },
    {
      id: 'medal-002',
      name: 'AI 学霸徽章',
      description: 'AI 题库正确率 90% 以上',
      requirement: '最近 7 天每日题库平均正确率 ≥ 90%',
    },
  ];

  private historyCounter = this.scoreHistory.length + 1;

  getScoreSummary(userId: string): ScoreSummary {
    const summary = this.scoreSummaries.find((item) => item.userId === userId);
    if (summary) {
      return summary;
    }

    const fallback: ScoreSummary = {
      userId,
      currentScore: 0,
      weeklyRank: null,
      weeklyProgress: 0,
      medalCount: 0,
    };

    this.scoreSummaries.push(fallback);
    return fallback;
  }

  getScoreHistory(userId: string, page = 1, pageSize = 10) {
    const records = this.scoreHistory.filter((item) => item.userId === userId);
    const total = records.length;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    return {
      page,
      pageSize,
      total,
      records: records.slice(start, end),
    };
  }

  getLeaderboard() {
    const entries = this.leaderboard;
    const currentUserRank = entries.find((item) => item.userId === 'demo-user');
    return {
      entries,
      currentUser: currentUserRank ?? null,
    };
  }

  getMedals() {
    return this.medals;
  }

  awardScore(
    userId: string,
    change: number,
    reason: ScoreReason,
    description: string,
    relatedId?: string,
  ): ScoreRecord {
    const summary = this.getScoreSummary(userId);
    summary.currentScore += change;
    summary.weeklyProgress += change;

    const record: ScoreRecord = {
      id: `score-${this.historyCounter.toString().padStart(3, '0')}`,
      userId,
      change,
      reason,
      description,
      relatedId,
      createdAt: new Date().toISOString(),
    };

    this.scoreHistory.unshift(record);
    this.historyCounter += 1;
    return record;
  }
}
