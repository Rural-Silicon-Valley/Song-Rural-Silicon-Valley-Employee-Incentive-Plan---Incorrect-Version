const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  process.env.API_BASE_URL ??
  'http://localhost:3000';

export interface DashboardSummary {
  tasks: {
    label: string;
    value: string;
    status: string;
  };
  quiz: {
    label: string;
    value: string;
  };
  score: {
    label: string;
    value: string;
    weeklyRank: string;
  };
}

export interface QuickLink {
  title: string;
  description: string;
  action: string;
  cta: string;
}

export interface LandingContent {
  hero: {
    badge: string;
    title: string;
    description: string;
    media: {
      light: string;
      dark: string;
      alt: string;
    };
    primaryAction: { label: string; href: string };
    secondaryAction: { label: string; href: string };
  };
  features: Array<{
    title: string;
    description: string;
    icon: string;
  }>;
  workflow: Array<{
    title: string;
    description: string;
  }>;
  callToAction: {
    title: string;
    description: string;
    primaryAction: { label: string; href: string };
    secondaryAction: { label: string; href: string };
  };
}

export interface DailyTask {
  id: string;
  date: string;
  title: string;
  description: string;
  deadline: string;
  priorityUploadBonus: boolean;
  status: 'pending' | 'submitted' | 'reviewed';
  latestSubmission?: TaskSubmission;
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

export interface Attachment {
  type: 'file' | 'link' | 'video';
  url: string;
  title?: string;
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

export interface DailyQuizItem {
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

export interface ScoreSummary {
  currentScore: number;
  weeklyRank: number | null;
  weeklyProgress: number;
  medalCount: number;
}

export interface ScoreRecord {
  id: string;
  change: number;
  reason: 'PRIORITY_UPLOAD' | 'TOP3_RANKING' | 'QUIZ_PASS' | 'FIX_ON_TIME' | 'MANUAL_ADJUST';
  description: string;
  relatedId?: string;
  createdAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  score: number;
  avatarUrl?: string;
  trend: 'up' | 'down' | 'stable';
}

export interface Medal {
  id: string;
  name: string;
  description: string;
  requirement: string;
  obtainedAt?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  category:
    | 'TASK_REMINDER'
    | 'QUIZ_REMINDER'
    | 'WRONG_BOOK_DEADLINE'
    | 'LEADERBOARD_UPDATE'
    | 'MEDAL_GRANTED';
  title: string;
  content: string;
  createdAt: string;
  readAt?: string;
  metadata?: Record<string, unknown>;
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
    },
    ...init,
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export function fetchDashboardSummary() {
  return fetchJson<DashboardSummary>('/dashboard/summary');
}

export function fetchDashboardQuickLinks() {
  return fetchJson<QuickLink[]>('/dashboard/quick-links');
}

export function fetchLandingContent() {
  return fetchJson<LandingContent>('/dashboard/landing-content');
}

export function fetchDailyTasks(date?: string) {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return fetchJson<DailyTask[]>(`/tasks/daily${query}`);
}

export function fetchTaskDetail(taskId: string) {
  return fetchJson<TaskDetail>(`/tasks/${taskId}`);
}

export async function createTaskSubmission(taskId: string, payload: {
  userId: string;
  attachments: Attachment[];
  description?: string;
}) {
  return fetchJson<TaskSubmission>(`/tasks/${taskId}/submissions`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateTaskSubmission(taskId: string, submissionId: string, payload: {
  userId: string;
  attachments: Attachment[];
  description?: string;
}) {
  return fetchJson<TaskSubmission>(`/tasks/${taskId}/submissions/${submissionId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function reviewTaskSubmission(taskId: string, submissionId: string, payload: {
  score: number;
  feedback: string;
}) {
  return fetchJson<TaskSubmission>(`/tasks/${taskId}/submissions/${submissionId}/review`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchDailyQuiz(userId: string, date?: string) {
  const params = new URLSearchParams({ userId });
  if (date) {
    params.set('date', date);
  }
  return fetchJson<DailyQuizItem[]>(`/quiz/daily?${params.toString()}`);
}

export async function submitQuizAnswer(questionId: string, payload: {
  userId: string;
  answers: string[];
}) {
  return fetchJson<DailyQuizItem>(`/quiz/daily/${questionId}/answer`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchWrongBook(userId: string, status?: WrongBookItem['status']) {
  const params = new URLSearchParams({ userId });
  if (status) {
    params.set('status', status);
  }
  return fetchJson<WrongBookItem[]>(`/quiz/wrong-book?${params.toString()}`);
}

export async function submitWrongFix(wrongId: string, payload: {
  userId: string;
  correctionText: string;
  attachmentUrl?: string;
}) {
  return fetchJson<WrongBookItem>(`/quiz/wrong-book/${wrongId}/fix`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchScoreSummary(userId: string) {
  return fetchJson<ScoreSummary>(`/scores/summary?userId=${encodeURIComponent(userId)}`);
}

export function fetchScoreHistory(userId: string, page = 1, pageSize = 10) {
  const params = new URLSearchParams({
    userId,
    page: String(page),
    pageSize: String(pageSize),
  });
  return fetchJson<{
    page: number;
    pageSize: number;
    total: number;
    records: ScoreRecord[];
  }>(`/scores/history?${params.toString()}`);
}

export function fetchLeaderboard() {
  return fetchJson<{
    entries: LeaderboardEntry[];
    currentUser: LeaderboardEntry | null;
  }>('/scores/leaderboard');
}

export function fetchMedals() {
  return fetchJson<Medal[]>('/scores/medals');
}

export function fetchNotifications(userId: string, page = 1, pageSize = 10) {
  const params = new URLSearchParams({
    userId,
    page: String(page),
    pageSize: String(pageSize),
  });
  return fetchJson<{
    total: number;
    page: number;
    pageSize: number;
    records: NotificationItem[];
  }>(`/notifications?${params.toString()}`);
}

export async function markNotificationRead(notificationId: string, payload: {
  userId: string;
}) {
  return fetchJson<NotificationItem | undefined>(`/notifications/${notificationId}/read`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
