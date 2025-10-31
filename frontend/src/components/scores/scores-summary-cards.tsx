'use client';

import {
  Box,
  Flex,
  Heading,
  Icon,
  Progress,
  Stack,
  Text,
} from '@chakra-ui/react';
import { IconType } from 'react-icons';
import { FiAward, FiTrendingUp, FiZap } from 'react-icons/fi';
import { ScoreSummary } from '../../lib/api';

interface SummaryCardProps {
  icon: IconType;
  title: string;
  value: string | number;
  description: string;
  progress?: number;
}

function SummaryCard({ icon: IconComponent, title, value, description, progress }: SummaryCardProps) {
  return (
    <Box borderWidth="1px" borderRadius="xl" p={5} bg="white" borderColor="gray.100" _dark={{ bg: 'gray.800', borderColor: 'gray.700' }}>
      <Stack spacing={4}>
        <Flex align="center" gap={3}>
          <Icon as={IconComponent} boxSize={5} color="brand.500" />
          <Text fontWeight="medium" color="gray.600" _dark={{ color: 'gray.400' }}>
            {title}
          </Text>
        </Flex>
        <Heading size="lg">{value}</Heading>
        <Text fontSize="sm" color="gray.500" _dark={{ color: 'gray.400' }}>
          {description}
        </Text>
        {typeof progress === 'number' ? (
          <Progress value={progress} size="sm" colorScheme="brand" borderRadius="full" />
        ) : null}
      </Stack>
    </Box>
  );
}

interface ScoresSummaryCardsProps {
  summary: ScoreSummary;
}

export function ScoresSummaryCards({ summary }: ScoresSummaryCardsProps) {
  return (
    <Stack direction={{ base: 'column', md: 'row' }} spacing={4}>
      <SummaryCard
        icon={FiAward}
        title="当前积分"
        value={summary.currentScore}
        description="保持高质量任务提交与测验通过可持续累积积分。"
      />
      <SummaryCard
        icon={FiTrendingUp}
        title="周排行"
        value={summary.weeklyRank ? `第 ${summary.weeklyRank} 名` : '暂无排名'}
        description="排行榜每日刷新，快来守住你的座次。"
      />
      <SummaryCard
        icon={FiZap}
        title="周进步值"
        value={`${summary.weeklyProgress}%`}
        description="最近一周的积分增长，与上周对比的提升比例。"
        progress={Math.min(100, Math.max(0, summary.weeklyProgress))}
      />
    </Stack>
  );
}
