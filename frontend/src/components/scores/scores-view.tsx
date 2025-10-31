'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Box,
  Button,
  Divider,
  Flex,
  Heading,
  Icon,
  SimpleGrid,
  Stack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Tag,
  Text,
  useToast,
} from '@chakra-ui/react';
import {
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiGift,
  FiRefreshCw,
  FiShield,
  FiTrendingUp,
} from 'react-icons/fi';
import {
  LeaderboardEntry,
  Medal,
  ScoreRecord,
  ScoreSummary,
  fetchLeaderboard,
  fetchMedals,
  fetchScoreHistory,
  fetchScoreSummary,
} from '../../lib/api';
import { LoadingState } from '../ui/loading-state';
import { ScoresSummaryCards } from './scores-summary-cards';

const DEFAULT_USER_ID = 'demo-user';

interface LeaderboardData {
  entries: LeaderboardEntry[];
  currentUser: LeaderboardEntry | null;
}

export function ScoresView() {
  const [summary, setSummary] = useState<ScoreSummary | null>(null);
  const [history, setHistory] = useState<ScoreRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardData | null>(null);
  const [medals, setMedals] = useState<Medal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  const loadScoreData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryData, historyData, leaderboardData, medalData] = await Promise.all([
        fetchScoreSummary(DEFAULT_USER_ID),
        fetchScoreHistory(DEFAULT_USER_ID),
        fetchLeaderboard(),
        fetchMedals(),
      ]);
      setSummary(summaryData);
      setHistory(historyData.records);
      setLeaderboard(leaderboardData);
      setMedals(medalData);
    } catch (err) {
      setError(err instanceof Error ? err.message : '无法加载积分数据');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadScoreData();
  }, []);

  const weeklyOverview = useMemo(() => {
    if (!history.length) return null;
    const thisWeek = history.filter((record) => record.reason !== 'MANUAL_ADJUST');
    const total = thisWeek.reduce((sum, record) => sum + record.change, 0);
    const positives = thisWeek.filter((record) => record.change > 0).length;
    const negatives = thisWeek.filter((record) => record.change < 0).length;
    return { total, positives, negatives };
  }, [history]);

  if (loading && !summary) {
    return <LoadingState rows={3} />;
  }

  if (error) {
    return (
      <Alert status="error" borderRadius="xl">
        <AlertIcon />
        <AlertDescription>{error}</AlertDescription>
        <Button ml={4} leftIcon={<FiRefreshCw />} size="sm" onClick={loadScoreData}>
          重试
        </Button>
      </Alert>
    );
  }

  if (!summary) {
    return null;
  }

  return (
    <Stack spacing={10}>
      <Stack spacing={2}>
        <Heading size="lg">积分中心</Heading>
        <Text color="gray.600" _dark={{ color: 'gray.400' }}>
          汇总每日任务、测验、复盘等行为的积分表现，激励你持续进步。
        </Text>
      </Stack>

      <ScoresSummaryCards summary={summary} />

      {weeklyOverview ? (
        <Box borderWidth="1px" borderRadius="xl" p={6} bg="white" borderColor="gray.100" _dark={{ bg: 'gray.800', borderColor: 'gray.700' }}>
          <Stack spacing={4}>
            <Flex align="center" justify="space-between">
              <Heading size="md">周度积分概览</Heading>
              <Tag colorScheme={weeklyOverview.total >= 0 ? 'green' : 'red'}>
                {weeklyOverview.total >= 0 ? '积分增长' : '积分回落'}
              </Tag>
            </Flex>
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
              <Box borderWidth="1px" borderRadius="lg" p={4} borderColor="gray.100" _dark={{ borderColor: 'gray.700' }}>
                <Stack spacing={1}>
                  <Flex align="center" gap={2}>
                    <Icon as={FiTrendingUp} />
                    <Text fontWeight="medium">净增积分</Text>
                  </Flex>
                  <Heading size="md">{weeklyOverview.total}</Heading>
                </Stack>
              </Box>
              <Box borderWidth="1px" borderRadius="lg" p={4} borderColor="gray.100" _dark={{ borderColor: 'gray.700' }}>
                <Stack spacing={1}>
                  <Flex align="center" gap={2}>
                    <Icon as={FiCheckCircle} />
                    <Text fontWeight="medium">正向事件</Text>
                  </Flex>
                  <Heading size="md">{weeklyOverview.positives}</Heading>
                </Stack>
              </Box>
              <Box borderWidth="1px" borderRadius="lg" p={4} borderColor="gray.100" _dark={{ borderColor: 'gray.700' }}>
                <Stack spacing={1}>
                  <Flex align="center" gap={2}>
                    <Icon as={FiClock} />
                    <Text fontWeight="medium">待改进</Text>
                  </Flex>
                  <Heading size="md">{weeklyOverview.negatives}</Heading>
                </Stack>
              </Box>
            </SimpleGrid>
          </Stack>
        </Box>
      ) : null}

      <Tabs variant="enclosed" colorScheme="brand">
        <TabList>
          <Tab>积分记录</Tab>
          <Tab>排行榜</Tab>
          <Tab>荣誉勋章</Tab>
        </TabList>
        <TabPanels>
          <TabPanel>
            <Stack spacing={4}>
              {!history.length ? (
                <Box borderWidth="1px" borderRadius="lg" p={6} textAlign="center">
                  <Heading size="sm" mb={2}>暂无积分记录</Heading>
                  <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                    完成任务、测验和复盘将获得积分奖励。
                  </Text>
                </Box>
              ) : (
                history.map((record) => (
                  <Box key={record.id} borderWidth="1px" borderRadius="lg" p={4} bg="white" borderColor="gray.100" _dark={{ bg: 'gray.800', borderColor: 'gray.700' }}>
                    <Stack spacing={2}>
                      <Flex justify="space-between" align="center">
                        <Text fontWeight="medium">{record.description}</Text>
                        <Tag colorScheme={record.change >= 0 ? 'green' : 'red'}>
                          {record.change >= 0 ? '+' : ''}{record.change}
                        </Tag>
                      </Flex>
                      <Flex justify="space-between" fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                        <Flex align="center" gap={2}>
                          <Icon as={FiCalendar} />
                          <Text>{new Date(record.createdAt).toLocaleString()}</Text>
                        </Flex>
                        {record.reason === 'PRIORITY_UPLOAD' ? '优先提交奖励' : null}
                        {record.reason === 'TOP3_RANKING' ? '周榜前三奖励' : null}
                        {record.reason === 'QUIZ_PASS' ? '测验通过奖励' : null}
                        {record.reason === 'FIX_ON_TIME' ? '错题修正奖励' : null}
                        {record.reason === 'MANUAL_ADJUST' ? '积分手动调整' : null}
                      </Flex>
                    </Stack>
                  </Box>
                ))
              )}
            </Stack>
          </TabPanel>
          <TabPanel>
            <Stack spacing={4}>
              {!leaderboard?.entries.length ? (
                <Box borderWidth="1px" borderRadius="lg" p={6} textAlign="center">
                  <Heading size="sm" mb={2}>排行榜尚未生成</Heading>
                  <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                    多参与活动，等候系统更新榜单。
                  </Text>
                </Box>
              ) : (
                leaderboard.entries.map((entry) => (
                  <Box
                    key={entry.rank}
                    borderWidth="1px"
                    borderRadius="lg"
                    p={4}
                    borderColor="gray.100"
                    bg={leaderboard.currentUser?.userId === entry.userId ? 'brand.50' : 'white'}
                    _dark={{
                      borderColor: 'gray.700',
                      bg: leaderboard.currentUser?.userId === entry.userId ? 'brand.900' : 'gray.800',
                    }}
                  >
                    <Flex justify="space-between" align="center">
                      <Flex align="center" gap={3}>
                        <Heading size="md">#{entry.rank}</Heading>
                        <Stack spacing={0}>
                          <Text fontWeight="medium">{entry.userName}</Text>
                          <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                            {entry.score} 分
                          </Text>
                        </Stack>
                      </Flex>
                      <Tag colorScheme={entry.trend === 'up' ? 'green' : entry.trend === 'down' ? 'red' : 'gray'}>
                        {entry.trend === 'up' ? '上升' : entry.trend === 'down' ? '下降' : '持平'}
                      </Tag>
                    </Flex>
                  </Box>
                ))
              )}
            </Stack>
          </TabPanel>
          <TabPanel>
            <Stack spacing={4}>
              {!medals.length ? (
                <Box borderWidth="1px" borderRadius="lg" p={6} textAlign="center">
                  <Heading size="sm" mb={2}>暂未获取勋章</Heading>
                  <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                    完成任务、坚持打卡即可解锁更多荣誉。
                  </Text>
                </Box>
              ) : (
                medals.map((medal) => (
                  <Box key={medal.id} borderWidth="1px" borderRadius="lg" p={4} borderColor="gray.100" _dark={{ borderColor: 'gray.700' }}>
                    <Stack spacing={2}>
                      <Flex align="center" gap={3}>
                        <Icon as={FiShield} />
                        <Heading size="sm">{medal.name}</Heading>
                        <Tag colorScheme={medal.obtainedAt ? 'green' : 'gray'}>
                          {medal.obtainedAt ? '已解锁' : '待解锁'}
                        </Tag>
                      </Flex>
                      <Text color="gray.600" _dark={{ color: 'gray.400' }}>{medal.description}</Text>
                      <Divider />
                      <Flex align="center" gap={2} fontSize="sm" color="gray.500" _dark={{ color: 'gray.400' }}>
                        <Icon as={FiGift} />
                        <Text>{medal.requirement}</Text>
                      </Flex>
                      {medal.obtainedAt ? (
                        <Flex align="center" gap={2} fontSize="sm" color="gray.500" _dark={{ color: 'gray.400' }}>
                          <Icon as={FiCalendar} />
                          <Text>解锁时间：{new Date(medal.obtainedAt).toLocaleDateString()}</Text>
                        </Flex>
                      ) : null}
                    </Stack>
                  </Box>
                ))
              )}
            </Stack>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Stack>
  );
}
