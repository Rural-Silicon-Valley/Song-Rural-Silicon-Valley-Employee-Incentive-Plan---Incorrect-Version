import { Suspense } from 'react';
import { Metadata } from 'next';
import { TasksView } from '../../../components/tasks/tasks-view';
import { LoadingState } from '../../../components/ui/loading-state';

export const metadata: Metadata = {
  title: '每日任务 - Village Silicon',
  description: '查看并提交今日任务，跟踪 AI 评审状态与积分奖励。',
};

export default function TasksPage() {
  return (
    <Suspense fallback={<LoadingState rows={2} />}>
      <TasksView />
    </Suspense>
  );
}
