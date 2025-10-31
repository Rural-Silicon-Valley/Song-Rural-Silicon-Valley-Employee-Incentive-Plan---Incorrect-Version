import { Suspense } from 'react';
import { Metadata } from 'next';
import { LoadingState } from '../../../components/ui/loading-state';
import { ScoresView } from '../../../components/scores/scores-view';

export const metadata: Metadata = {
  title: '积分中心 - Village Silicon',
  description: '查看积分趋势、排行榜和勋章，持续激励学习进步。',
};

export default function ScoresPage() {
  return (
    <Suspense fallback={<LoadingState rows={3} />}>
      <ScoresView />
    </Suspense>
  );
}
