import { Suspense } from 'react';
import { Metadata } from 'next';
import { LoadingState } from '../../../components/ui/loading-state';
import { QuizView } from '../../../components/quiz/quiz-view';

export const metadata: Metadata = {
  title: '每日 AI 习题 - Village Silicon',
  description: '参与每日 AI 习题挑战，获取即时解析与知识复盘。',
};

export default function QuizPage() {
  return (
    <Suspense fallback={<LoadingState rows={2} />}>
      <QuizView />
    </Suspense>
  );
}
