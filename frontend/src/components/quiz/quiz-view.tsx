'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Box,
  Button,
  Flex,
  Heading,
  Icon,
  SimpleGrid,
  Stack,
  Text,
  useToast,
} from '@chakra-ui/react';
import { FiAward, FiRefreshCw, FiTarget } from 'react-icons/fi';
import { DailyQuizItem, fetchDailyQuiz, submitQuizAnswer } from '../../lib/api';
import { LoadingState } from '../ui/loading-state';
import { QuizQuestionCard } from './quiz-question-card';

const DEFAULT_USER_ID = 'demo-user';

export function QuizView() {
  const [questions, setQuestions] = useState<DailyQuizItem[] | null>(null);
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  const loadQuiz = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDailyQuiz(DEFAULT_USER_ID);
      setQuestions(data);
      setSelected(() =>
        data.reduce<Record<string, string[]>>((acc, item) => {
          acc[item.id] = item.submittedAnswer ?? [];
          return acc;
        }, {}),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : '无法加载习题');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuiz();
  }, []);

  const answeredCount = useMemo(() => {
    if (!questions) return 0;
    return questions.filter((item) => item.status === 'answered').length;
  }, [questions]);

  const handleSubmit = async (question: DailyQuizItem) => {
    if (!selected[question.id]?.length) return;
    setSubmitting((prev) => ({ ...prev, [question.id]: true }));
    try {
      const result = await submitQuizAnswer(question.id, {
        userId: DEFAULT_USER_ID,
        answers: selected[question.id],
      });
      setQuestions((prev) =>
        prev?.map((item) => (item.id === question.id ? result : item)) ?? [result],
      );
      toast({
        title: result.isCorrect ? '回答正确！' : '已提交，看看解析',
        status: result.isCorrect ? 'success' : 'info',
      });
    } catch (err) {
      toast({
        title: '提交失败',
        description: err instanceof Error ? err.message : '请稍后重试',
        status: 'error',
      });
    } finally {
      setSubmitting((prev) => ({ ...prev, [question.id]: false }));
    }
  };

  const handleRestart = (questionId: string) => {
    setQuestions((prev) =>
      prev?.map((item) =>
        item.id === questionId
          ? {
              ...item,
              status: 'pending',
              submittedAnswer: [],
              isCorrect: undefined,
              explanation: undefined,
              correctAnswer: undefined,
            }
          : item,
      ) ?? null,
    );
    setSelected((prev) => ({ ...prev, [questionId]: [] }));
  };

  if (loading && !questions) {
    return <LoadingState rows={2} />;
  }

  if (error) {
    return (
      <Alert status="error" borderRadius="xl">
        <AlertIcon />
        <AlertDescription>{error}</AlertDescription>
        <Button ml={4} size="sm" onClick={loadQuiz} leftIcon={<FiRefreshCw />}>
          重新加载
        </Button>
      </Alert>
    );
  }

  if (!questions?.length) {
    return (
      <Box borderWidth="1px" borderRadius="xl" p={8} textAlign="center">
        <Heading size="md" mb={2}>今日题目未准备</Heading>
        <Text color="gray.600">稍后再来看看新的 AI 挑战。</Text>
        <Button mt={6} onClick={loadQuiz} leftIcon={<FiRefreshCw />} variant="outline">
          刷新
        </Button>
      </Box>
    );
  }

  return (
    <Stack spacing={8}>
      <Stack spacing={1}>
        <Heading size="lg">每日 AI 习题</Heading>
        <Text color="gray.600" _dark={{ color: 'gray.400' }}>
          根据你的学习路径，AI 推送量身定制的巩固题。回答后即可查看解析与推荐复习点。
        </Text>
      </Stack>

      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
        <Box borderWidth="1px" borderRadius="xl" p={4} bg="white" borderColor="gray.100" _dark={{ bg: 'gray.800', borderColor: 'gray.700' }}>
          <Stack spacing={1}>
            <Flex align="center" gap={2}>
              <Icon as={FiTarget} />
              <Text fontWeight="medium">今日题量</Text>
            </Flex>
            <Heading size="lg">{questions.length} 题</Heading>
          </Stack>
        </Box>
        <Box borderWidth="1px" borderRadius="xl" p={4} bg="white" borderColor="gray.100" _dark={{ bg: 'gray.800', borderColor: 'gray.700' }}>
          <Stack spacing={1}>
            <Flex align="center" gap={2}>
              <Icon as={FiAward} />
              <Text fontWeight="medium">已完成</Text>
            </Flex>
            <Heading size="lg">{answeredCount}</Heading>
          </Stack>
        </Box>
        <Box borderWidth="1px" borderRadius="xl" p={4} bg="white" borderColor="gray.100" _dark={{ bg: 'gray.800', borderColor: 'gray.700' }}>
          <Stack spacing={1}>
            <Flex align="center" gap={2}>
              <Icon as={FiRefreshCw} />
              <Text fontWeight="medium">复练提示</Text>
            </Flex>
            <Text color="gray.600" _dark={{ color: 'gray.400' }}>
              做错欢迎复练，AI 将保留解析方便你对照复盘。
            </Text>
          </Stack>
        </Box>
      </SimpleGrid>

      <Stack spacing={6}>
        {questions.map((question) => (
          <QuizQuestionCard
            key={question.id}
            question={question}
            selectedOptions={selected[question.id] ?? []}
            onSelect={(next) => setSelected((prev) => ({ ...prev, [question.id]: next }))}
            onSubmit={() => handleSubmit(question)}
            onReset={() => handleRestart(question.id)}
            submitting={submitting[question.id]}
          />
        ))}
      </Stack>
    </Stack>
  );
}
