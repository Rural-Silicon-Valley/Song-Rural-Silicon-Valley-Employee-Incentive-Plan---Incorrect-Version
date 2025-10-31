'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Icon,
  Stack,
  Tab,
  TabIndicator,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  useColorModeValue,
  useToast,
} from '@chakra-ui/react';
import {
  FiBell,
  FiBook,
  FiCheckCircle,
  FiList,
  FiRefreshCw,
  FiStar,
} from 'react-icons/fi';
import {
  NotificationItem,
  fetchNotifications,
  markNotificationRead,
} from '../../lib/api';
import { LoadingState } from '../ui/loading-state';

const DEFAULT_USER_ID = 'demo-user';

export function NotificationsView() {
  const [records, setRecords] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  const loadNotifications = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNotifications(DEFAULT_USER_ID, 1, 30);
      setRecords(data.records);
    } catch (err) {
      setError(err instanceof Error ? err.message : '无法获取通知');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unreadCount = useMemo(() => records.filter((item) => !item.readAt).length, [records]);

  const handleMarkRead = async (notificationId: string) => {
    try {
      await markNotificationRead(notificationId, { userId: DEFAULT_USER_ID });
      setRecords((prev) =>
        prev.map((item) =>
          item.id === notificationId ? { ...item, readAt: new Date().toISOString() } : item,
        ),
      );
    } catch (err) {
      toast({
        title: '标记失败',
        description: err instanceof Error ? err.message : '请稍后重试',
        status: 'error',
      });
    }
  };

  const groups = useMemo(() => {
    const categorize = (category: NotificationItem['category']) =>
      records.filter((record) => record.category === category);
    return {
      all: records,
      tasks: categorize('TASK_REMINDER'),
      quiz: categorize('QUIZ_REMINDER'),
      score: records.filter((record) => record.category === 'LEADERBOARD_UPDATE' || record.category === 'MEDAL_GRANTED'),
      wrong: categorize('WRONG_BOOK_DEADLINE'),
    };
  }, [records]);

  const renderEmpty = (message: string) => (
    <Box borderWidth="1px" borderRadius="xl" p={8} textAlign="center">
      <Heading size="sm" mb={2}>暂无通知</Heading>
      <Text color="gray.600" _dark={{ color: 'gray.400' }}>{message}</Text>
    </Box>
  );

  const cardBorder = useColorModeValue('gray.100', 'gray.700');

  if (loading && !records.length) {
    return <LoadingState rows={2} />;
  }

  if (error) {
    return (
      <Alert status="error" borderRadius="xl">
        <AlertIcon />
        <AlertDescription>{error}</AlertDescription>
        <Button ml={4} size="sm" leftIcon={<FiRefreshCw />} onClick={loadNotifications}>
          重试
        </Button>
      </Alert>
    );
  }

  return (
    <Stack spacing={8}>
      <Flex justify="space-between" align={{ base: 'flex-start', md: 'center' }} direction={{ base: 'column', md: 'row' }} gap={4}>
        <Stack spacing={1}>
          <Heading size="lg">消息中心</Heading>
          <Text color="gray.600" _dark={{ color: 'gray.400' }}>
            集中查看每日任务提醒、测验通知、积分变化与排行榜动态。
          </Text>
        </Stack>
        <Button variant="outline" leftIcon={<FiRefreshCw />} onClick={loadNotifications}>
          刷新
        </Button>
      </Flex>

      <Tabs variant="soft-rounded" colorScheme="brand">
        <TabList flexWrap="wrap" gap={2}>
          <Tab>
            <Flex align="center" gap={2}>
              <Icon as={FiBell} />
              全部
              {unreadCount ? (
                <Badge ml={2} colorScheme="purple">{unreadCount}</Badge>
              ) : null}
            </Flex>
          </Tab>
          <Tab>
            <Flex align="center" gap={2}>
              <Icon as={FiCheckCircle} />
              任务
            </Flex>
          </Tab>
          <Tab>
            <Flex align="center" gap={2}>
              <Icon as={FiBook} />
              习题
            </Flex>
          </Tab>
          <Tab>
            <Flex align="center" gap={2}>
              <Icon as={FiStar} />
              积分 & 勋章
            </Flex>
          </Tab>
          <Tab>
            <Flex align="center" gap={2}>
              <Icon as={FiList} />
              错题提醒
            </Flex>
          </Tab>
        </TabList>
        <TabIndicator mt="-1.5px" height="2px" borderRadius="full" bg="brand.500" />
        <TabPanels>
          <TabPanel>
            <Stack spacing={4}>
              {groups.all.length ? (
                groups.all.map((notification) => (
                  <Box key={notification.id} borderWidth="1px" borderRadius="xl" p={5} borderColor={cardBorder} bg={!notification.readAt ? 'brand.50' : 'white'} _dark={{ bg: !notification.readAt ? 'brand.900' : 'gray.800' }}>
                    <Stack spacing={2}>
                      <Flex justify="space-between" align="center">
                        <Heading size="sm">{notification.title}</Heading>
                        {!notification.readAt ? (
                          <Button size="sm" variant="outline" onClick={() => handleMarkRead(notification.id)}>
                            标记已读
                          </Button>
                        ) : null}
                      </Flex>
                      <Text color="gray.600" _dark={{ color: 'gray.400' }}>{notification.content}</Text>
                      <Text fontSize="sm" color="gray.500" _dark={{ color: 'gray.400' }}>
                        {new Date(notification.createdAt).toLocaleString()}
                      </Text>
                    </Stack>
                  </Box>
                ))
              ) : (
                renderEmpty('暂时没有新的通知。')
              )}
            </Stack>
          </TabPanel>
          <TabPanel>
            <Stack spacing={4}>
              {groups.tasks.length ? (
                groups.tasks.map((notification) => (
                  <NotificationItemCard key={notification.id} notification={notification} onMarkRead={handleMarkRead} borderColor={cardBorder} />
                ))
              ) : (
                renderEmpty('没有新的任务提醒。')
              )}
            </Stack>
          </TabPanel>
          <TabPanel>
            <Stack spacing={4}>
              {groups.quiz.length ? (
                groups.quiz.map((notification) => (
                  <NotificationItemCard key={notification.id} notification={notification} onMarkRead={handleMarkRead} borderColor={cardBorder} />
                ))
              ) : (
                renderEmpty('学习任务都很棒，暂无习题提醒。')
              )}
            </Stack>
          </TabPanel>
          <TabPanel>
            <Stack spacing={4}>
              {groups.score.length ? (
                groups.score.map((notification) => (
                  <NotificationItemCard key={notification.id} notification={notification} onMarkRead={handleMarkRead} borderColor={cardBorder} />
                ))
              ) : (
                renderEmpty('暂无积分或勋章动态。')
              )}
            </Stack>
          </TabPanel>
          <TabPanel>
            <Stack spacing={4}>
              {groups.wrong.length ? (
                groups.wrong.map((notification) => (
                  <NotificationItemCard key={notification.id} notification={notification} onMarkRead={handleMarkRead} borderColor={cardBorder} />
                ))
              ) : (
                renderEmpty('错题都及时复盘了，暂无提醒。')
              )}
            </Stack>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Stack>
  );
}

interface NotificationItemCardProps {
  notification: NotificationItem;
  onMarkRead: (id: string) => void;
  borderColor: string;
}

function NotificationItemCard({ notification, onMarkRead, borderColor }: NotificationItemCardProps) {
  return (
    <Box key={notification.id} borderWidth="1px" borderRadius="xl" p={5} borderColor={borderColor} bg={!notification.readAt ? 'brand.50' : 'white'} _dark={{ bg: !notification.readAt ? 'brand.900' : 'gray.800' }}>
      <Stack spacing={2}>
        <Flex justify="space-between" align="center">
          <Heading size="sm">{notification.title}</Heading>
          {!notification.readAt ? (
            <Button size="sm" variant="outline" onClick={() => onMarkRead(notification.id)}>
              标记已读
            </Button>
          ) : null}
        </Flex>
        <Text color="gray.600" _dark={{ color: 'gray.400' }}>{notification.content}</Text>
        <Text fontSize="sm" color="gray.500" _dark={{ color: 'gray.400' }}>
          {new Date(notification.createdAt).toLocaleString()}
        </Text>
      </Stack>
    </Box>
  );
}
