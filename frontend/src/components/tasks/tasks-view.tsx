'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Badge,
  Button,
  Flex,
  Grid,
  GridItem,
  Heading,
  Icon,
  Stack,
  Text,
  useDisclosure,
  useToast,
} from '@chakra-ui/react';
import { FiArrowRight, FiClock, FiRefreshCw, FiUpload } from 'react-icons/fi';
import {
  Attachment,
  DailyTask,
  fetchDailyTasks,
  fetchTaskDetail,
  createTaskSubmission,
  updateTaskSubmission,
} from '../../lib/api';
import { TaskDetailDrawer } from '../tasks/task-detail-drawer';
import { TaskSubmissionModal } from '../tasks/task-submission-modal';
import { LoadingState } from '../ui/loading-state';

const DEFAULT_USER_ID = 'demo-user';

export function TasksView() {
  const [tasks, setTasks] = useState<DailyTask[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [detailTask, setDetailTask] = useState<Awaited<ReturnType<typeof fetchTaskDetail>> | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [submissionTaskId, setSubmissionTaskId] = useState<string | null>(null);
  const taskDrawer = useDisclosure();
  const submissionModal = useDisclosure();
  const toast = useToast();

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDailyTasks();
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '无法加载任务');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const data = await fetchDailyTasks();
        if (active) {
          setTasks(data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : '无法加载任务');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleViewDetail = async (taskId: string) => {
    setSelectedTaskId(taskId);
    taskDrawer.onOpen();
    setIsDetailLoading(true);
    setDetailTask(null);
    try {
      const detail = await fetchTaskDetail(taskId);
      setDetailTask(detail);
    } catch (err) {
      toast({
        title: '加载任务详情失败',
        description: err instanceof Error ? err.message : '请稍后重试',
        status: 'error',
      });
      taskDrawer.onClose();
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleOpenSubmission = (taskId: string) => {
    setSubmissionTaskId(taskId);
    submissionModal.onOpen();
  };

  const handleSubmitTask = async (taskId: string, payload: { attachments: Attachment[]; description?: string; submissionId?: string }) => {
    try {
      if (payload.submissionId) {
        await updateTaskSubmission(taskId, payload.submissionId, {
          userId: DEFAULT_USER_ID,
          attachments: payload.attachments,
          description: payload.description,
        });
      } else {
        await createTaskSubmission(taskId, {
          userId: DEFAULT_USER_ID,
          attachments: payload.attachments,
          description: payload.description,
        });
      }

      toast({
        title: payload.submissionId ? '提交已更新' : '提交完成',
        status: 'success',
      });
      await loadTasks();
    } catch (err) {
      toast({
        title: '提交失败',
        description: err instanceof Error ? err.message : '请稍后重试',
        status: 'error',
      });
    } finally {
      submissionModal.onClose();
    }
  };

  const currentTask = useMemo(() => {
    if (!tasks) return [] as Array<DailyTask & { statusLabel: string }>;
    return tasks.map((task) => ({
      ...task,
      statusLabel:
        task.status === 'pending'
          ? '待提交'
          : task.status === 'submitted'
          ? '待评审'
          : '已评审',
    }));
  }, [tasks]);

  if (loading && !tasks) {
    return <LoadingState rows={2} />;
  }

  if (error) {
    return (
      <Box borderWidth="1px" borderRadius="xl" p={8} textAlign="center">
        <Heading size="md" mb={2}>任务加载失败</Heading>
        <Text color="gray.600">{error}</Text>
        <Button mt={6} leftIcon={<FiRefreshCw />} onClick={loadTasks}>
          重新加载
        </Button>
      </Box>
    );
  }

  return (
    <Stack spacing={8}>
      <Flex justify="space-between" align={{ base: 'flex-start', md: 'center' }} direction={{ base: 'column', md: 'row' }} gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">今日任务</Heading>
          <Text color="gray.600" _dark={{ color: 'gray.400' }}>完成任务获取积分奖励，并查看 AI 评审结果。</Text>
        </Stack>
        <Button leftIcon={<FiRefreshCw />} variant="outline" onClick={loadTasks}>刷新</Button>
      </Flex>

      {loading ? <LoadingState rows={2} /> : null}

      <Grid templateColumns={{ base: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' }} gap={6}>
        {currentTask.map((task) => (
          <GridItem key={task.id} borderWidth="1px" borderRadius="xl" borderColor="gray.100" _dark={{ borderColor: 'gray.700', bg: 'gray.800' }} p={6} bg="white">
            <Stack spacing={4}>
              <Stack spacing={2}>
                <Flex align="center" justify="space-between">
                  <Heading size="md">{task.title}</Heading>
                  <Badge colorScheme={task.status === 'reviewed' ? 'green' : task.status === 'submitted' ? 'yellow' : 'gray'}>{task.statusLabel}</Badge>
                </Flex>
                <Text color="gray.600" _dark={{ color: 'gray.400' }}>{task.description}</Text>
              </Stack>

              <Stack spacing={1} fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                <Flex align="center" gap={2}>
                  <Icon as={FiClock} />
                  <Text>截止时间：{new Date(task.deadline).toLocaleString()}</Text>
                </Flex>
                {task.latestSubmission ? (
                  <Text>最近提交：{new Date(task.latestSubmission.submittedAt).toLocaleString()}</Text>
                ) : (
                  <Text>还未提交</Text>
                )}
              </Stack>

              <Flex gap={3} wrap="wrap">
                <Button variant="outline" leftIcon={<FiArrowRight />} onClick={() => handleViewDetail(task.id)}>查看详情</Button>
                <Button colorScheme="brand" leftIcon={<FiUpload />} onClick={() => handleOpenSubmission(task.id)}>
                  {task.latestSubmission ? '更新提交' : '提交任务'}
                </Button>
              </Flex>
            </Stack>
          </GridItem>
        ))}
      </Grid>

      <TaskDetailDrawer
        isOpen={taskDrawer.isOpen}
        onClose={() => {
          taskDrawer.onClose();
          setDetailTask(null);
          setSelectedTaskId(null);
        }}
        task={detailTask}
        loading={isDetailLoading}
      />

      <TaskSubmissionModal
        isOpen={submissionModal.isOpen}
        onClose={() => submissionModal.onClose()}
        task={tasks?.find((item) => item.id === submissionTaskId) ?? null}
        onSubmit={handleSubmitTask}
      />
    </Stack>
  );
}
