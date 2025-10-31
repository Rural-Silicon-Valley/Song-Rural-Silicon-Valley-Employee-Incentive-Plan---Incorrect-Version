import { Injectable } from '@nestjs/common';

@Injectable()
export class DashboardService {
  getSummary() {
    return {
      tasks: {
        label: '今日任务',
        value: '1 项待完成',
        status: 'pending',
      },
      quiz: {
        label: 'AI 题库',
        value: '5 题待解',
      },
      score: {
        label: '当前积分',
        value: '0 / 15',
        weeklyRank: '--',
      },
    };
  }

  getQuickLinks() {
    return [
      {
        title: '每日任务中心',
        description: '查看今日任务要求、上传成果并跟踪审核进度。',
        action: '/tasks',
        cta: '进入任务',
      },
      {
        title: 'AI 题库练习',
        description: '完成每日 5 道题，获取积分并记录错题。',
        action: '/quiz/daily',
        cta: '开始答题',
      },
      {
        title: '积分与错题本',
        description: '查看积分流水、周榜排名以及错题讲解。',
        action: '/scores',
        cta: '查看详情',
      },
    ];
  }

  getLandingContent() {
    return {
      hero: {
        badge: 'Village Silicon · 打卡成长计划',
        title: '打卡学习、AI 题库与积分激励的统一工作台',
        description:
          '集任务管理、AI 辅助学习、积分排行榜与错题本于一体，通过游戏化机制提升学习动力，让团队每天都有新收获。',
        media: {
          light: '/hero/hero-light.svg',
          dark: '/hero/hero-dark.svg',
          alt: 'Village Silicon Dashboard Preview',
        },
        primaryAction: {
          label: '进入工作台',
          href: '/dashboard',
        },
        secondaryAction: {
          label: '查看系统设计',
          href: '/docs/system-design',
        },
      },
      features: [
        {
          title: '每日任务激励',
          description: '清晰的打卡任务与自动提醒，每一次完成都能获得积分奖励与队伍贡献。',
          icon: 'motivation',
        },
        {
          title: 'AI 题库练习',
          description: '智能推送每日题目，错题自动加入错题本，AI 助手提供解析与复习建议。',
          icon: 'ai',
        },
        {
          title: '积分与排行榜',
          description: '个人积分、周榜、勋章系统多重激励，让成长成果可视化。',
          icon: 'ranking',
        },
        {
          title: '多维数据仪表盘',
          description: '统一仪表盘呈现学习活跃、任务完成率、错题纠正率等关键指标。',
          icon: 'analytics',
        },
        {
          title: '成长激励礼包',
          description: '积分兑换成长礼包，鼓励持续学习与跨团队协作。',
          icon: 'rewards',
        },
        {
          title: '专家陪跑课堂',
          description: '定期线上直播课与辅导，结合学习数据给出针对性的成长路径。',
          icon: 'mentorship',
        },
      ],
      workflow: [
        {
          title: '签到启动',
          description: '成员领取每日任务与学习目标，系统自动推送提醒。',
        },
        {
          title: '学习与提交',
          description: '完成 AI 题库与实践任务，上传成果并触发 AI 审核。',
        },
        {
          title: 'AI 反馈',
          description: 'AI 自动给出评分、解析与改进建议，未通过可再次挑战。',
        },
        {
          title: '积分与勋章',
          description: '积分自动累积，达成里程碑解锁勋章和成长礼包。',
        },
        {
          title: '数据透视',
          description: '仪表盘实时展示个人与团队指标，驱动持续优化。',
        },
      ],
      callToAction: {
        title: '现在加入农村硅谷成长计划',
        description: '立即体验一站式 AI 赋能的学习与激励平台，打造高复利的成长飞轮。',
        primaryAction: {
          label: '申请试用',
          href: '/signup',
        },
        secondaryAction: {
          label: '联系我们',
          href: '/contact',
        },
      },
    };
  }
}
