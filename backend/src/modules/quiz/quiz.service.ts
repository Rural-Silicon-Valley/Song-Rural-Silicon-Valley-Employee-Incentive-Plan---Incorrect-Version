import { Injectable, NotFoundException } from '@nestjs/common';
import { ScoresService } from '../scores/scores.service';
import { NotificationsService } from '../notifications/notifications.service';

export type QuizDifficulty = 'easy' | 'medium' | 'hard';
export type QuizType = 'single' | 'multiple' | 'true_false';

export interface QuizOption {
  key: string;
  label: string;
}

export interface DailyQuizItem {
  id: string;
  type: QuizType;
  stem: string;
  options: QuizOption[];
  knowledgeTags: string[];
  difficulty: QuizDifficulty;
  status: 'pending' | 'answered';
  submittedAnswer?: string[];
  isCorrect?: boolean;
  explanation?: string;
  correctAnswer?: string[];
}

export interface WrongBookItem {
  id: string;
  questionId: string;
  userId: string;
  stem: string;
  submittedAnswer: string[];
  correctAnswer: string[];
  explanation: string;
  fixDeadline: string;
  status: 'pending' | 'fixed' | 'expired';
  lastUpdateAt: string;
}

interface InternalQuizItem extends DailyQuizItem {
  correctAnswer: string[];
  explanation: string;
}

@Injectable()
export class QuizService {
  private dailyQuizzes: Record<string, InternalQuizItem[]> = {
    '2025-10-28': [
      {
        id: 'quiz-001',
        type: 'single',
        stem: '以下哪项是将大型语言模型用于企业知识库问答的关键挑战？',
        options: [
          { key: 'A', label: '模型参数量不足' },
          { key: 'B', label: '无法支持多轮对话' },
          { key: 'C', label: '知识更新滞后导致答案过期' },
          { key: 'D', label: '模型无法理解自然语言' },
        ],
        knowledgeTags: ['LLM', 'RAG', '知识管理'],
        difficulty: 'easy',
        status: 'pending',
        correctAnswer: ['C'],
        explanation:
          '企业知识库内容更新频繁，若仅靠模型训练的静态参数容易产生过期答案，需要结合检索增强等方案。',
      },
      {
        id: 'quiz-002',
        type: 'true_false',
        stem: '在对话型 AI 应用中，为提高准确性，引入“思维链”（Chain-of-Thought）提示可以帮助模型更好地推理。',
        options: [
          { key: 'A', label: '正确' },
          { key: 'B', label: '错误' },
        ],
        knowledgeTags: ['Prompt Engineering', 'Chain-of-Thought'],
        difficulty: 'easy',
        status: 'pending',
        correctAnswer: ['A'],
        explanation: '引导模型展示推理过程能提升复杂问题的解答准确性。',
      },
      {
        id: 'quiz-003',
        type: 'single',
        stem: '在构建 AI 代码助手时，以下哪种方法最适合减少模型提供的错误或幻觉答案？',
        options: [
          { key: 'A', label: '增加模型参数规模' },
          { key: 'B', label: '训练更多样本但不做评估' },
          { key: 'C', label: '引入静态规则过滤模型输出' },
          { key: 'D', label: '结合运行时验证，如单元测试或 lint 检查结果' },
        ],
        knowledgeTags: ['AI Coding Assistant', 'Testing'],
        difficulty: 'medium',
        status: 'pending',
        correctAnswer: ['D'],
        explanation: '将模型输出与实际的编译/测试结果结合，可以显著降低错误概率。',
      },
      {
        id: 'quiz-004',
        type: 'multiple',
        stem: '在评估大模型问答质量时，下列哪些指标通常用于衡量效果？',
        options: [
          { key: 'A', label: 'BLEU / ROUGE 等文本相似度指标' },
          { key: 'B', label: '用户满意度调查结果' },
          { key: 'C', label: '推理链长度' },
          { key: 'D', label: '人工评审的正确率与覆盖率' },
        ],
        knowledgeTags: ['Evaluation', 'LLM'],
        difficulty: 'medium',
        status: 'pending',
        correctAnswer: ['A', 'B', 'D'],
        explanation: '常见评估包含自动指标、用户反馈与人工评审，推理链长度仅是中间特征。',
      },
      {
        id: 'quiz-005',
        type: 'single',
        stem: '针对复杂的企业流程问答系统，引入检索增强生成（RAG）的主要好处是：',
        options: [
          { key: 'A', label: '显著降低对提示词的要求' },
          { key: 'B', label: '使模型无需访问企业数据即可回答问题' },
          { key: 'C', label: '结合实时文档检索，提升答案准确性与可追溯性' },
          { key: 'D', label: '完全代替人工编写业务流程' },
        ],
        knowledgeTags: ['RAG', 'LLM 应用'],
        difficulty: 'hard',
        status: 'pending',
        correctAnswer: ['C'],
        explanation: 'RAG 可在推理时检索最新的企业文档，为回答提供上下文支撑。',
      },
    ],
  };

  private wrongBook: WrongBookItem[] = [];

  constructor(
    private readonly scoresService: ScoresService,
    private readonly notificationsService: NotificationsService,
  ) {}

  getDailyQuiz(userId: string, date?: string): DailyQuizItem[] {
    const targetDate = date ?? new Date().toISOString().slice(0, 10);
    const quizList = this.dailyQuizzes[targetDate] ?? [];

    return quizList.map((item) => this.toPublicQuiz(item, userId));
  }

  submitAnswer(
    userId: string,
    questionId: string,
    submission: { answers: string[] },
    date?: string,
  ) {
    const targetDate = date ?? new Date().toISOString().slice(0, 10);
    const quizList = this.dailyQuizzes[targetDate];
    if (!quizList) {
      throw new NotFoundException('当日题目不存在');
    }

    const question = quizList.find((item) => item.id === questionId);
    if (!question) {
      throw new NotFoundException('题目不存在');
    }

    const sortedSubmitted = [...submission.answers].sort();
    const sortedCorrect = [...question.correctAnswer].sort();

    question.status = 'answered';
    question.submittedAnswer = sortedSubmitted;
    question.isCorrect = this.equals(sortedSubmitted, sortedCorrect);

    if (question.isCorrect) {
      this.scoresService.awardScore(userId, 1, 'QUIZ_PASS', 'AI 题库答题正确', question.id);
    } else {
      this.addToWrongBook(userId, question, sortedSubmitted);
      this.notificationsService.pushNotification({
        userId,
        category: 'WRONG_BOOK_DEADLINE',
        title: '题库错题提醒',
        content: `题目“${question.stem.slice(0, 12)}...”答错，记得在三天内纠正。`,
        metadata: { questionId: question.id },
      });
    }

    return this.toPublicQuiz(question, userId);
  }

  getWrongBook(userId: string, status?: WrongBookItem['status']) {
    return this.wrongBook.filter((item) => {
      if (item.userId !== userId) {
        return false;
      }
      return status ? item.status === status : true;
    });
  }

  submitFix(userId: string, wrongId: string, payload: { correctionText: string; attachmentUrl?: string }) {
    const target = this.wrongBook.find((item) => item.id === wrongId && item.userId === userId);
    if (!target) {
      throw new NotFoundException('未找到错题记录');
    }

    target.status = 'fixed';
    target.lastUpdateAt = new Date().toISOString();

    this.scoresService.awardScore(userId, 1, 'FIX_ON_TIME', '错题按时纠正', wrongId);
    this.notificationsService.pushNotification({
      userId,
      category: 'QUIZ_REMINDER',
      title: '纠错积分已到账',
      content: '做得好！错题已经纠正，积分 +1。',
      metadata: { wrongId },
    });

    return target;
  }

  private addToWrongBook(userId: string, question: InternalQuizItem, submittedAnswer: string[]) {
    const wrong: WrongBookItem = {
      id: `wrong-${userId}-${question.id}`,
      questionId: question.id,
      userId,
      stem: question.stem,
      submittedAnswer,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      fixDeadline: this.addDays(new Date(), 3).toISOString(),
      status: 'pending',
      lastUpdateAt: new Date().toISOString(),
    };

    this.wrongBook = this.wrongBook.filter(
      (item) => !(item.userId === userId && item.questionId === wrong.questionId),
    );
    this.wrongBook.unshift(wrong);
  }

  private toPublicQuiz(question: InternalQuizItem, userId: string): DailyQuizItem {
    return {
      id: question.id,
      type: question.type,
      stem: question.stem,
      options: question.options,
      knowledgeTags: question.knowledgeTags,
      difficulty: question.difficulty,
      status: question.status,
      submittedAnswer: question.submittedAnswer,
      isCorrect: question.isCorrect,
      explanation: question.explanation,
      correctAnswer:
        question.status === 'answered' ||
        this.wrongBook.some(
          (item) => item.userId === userId && item.questionId === question.id,
        )
          ? question.correctAnswer
          : undefined,
    };
  }

  private equals(a: string[], b: string[]): boolean {
    if (a.length !== b.length) {
      return false;
    }
    return a.every((value, index) => value === b[index]);
  }

  private addDays(date: Date, days: number) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }
}
