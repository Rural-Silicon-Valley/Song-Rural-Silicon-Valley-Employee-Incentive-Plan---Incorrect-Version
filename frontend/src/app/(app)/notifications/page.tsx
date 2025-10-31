import { Suspense } from 'react';
import { Metadata } from 'next';
import { LoadingState } from '../../../components/ui/loading-state';
import { NotificationsView } from '../../../components/notifications/notifications-view';

export const metadata: Metadata = {
  title: '消息中心 - Village Silicon',
  description: '查看任务提醒、积分更新、排行榜动态等实时通知。',
};

export default function NotificationsPage() {
  return (
    <Suspense fallback={<LoadingState rows={2} />}>
      <NotificationsView />
    </Suspense>
  );
}
