'use client';

import {
  Stat,
  StatLabel,
  StatNumber,
  Flex,
  Icon,
  Box,
  useColorModeValue,
} from '@chakra-ui/react';
import { FiAward, FiBarChart2, FiBookOpen, FiCheckCircle } from 'react-icons/fi';

type StatsCardIcon = 'tasks' | 'quiz' | 'score' | 'default';

interface StatsCardProps {
  label: string;
  value: string;
  icon?: StatsCardIcon;
}

const iconMap: Record<StatsCardIcon, React.ComponentType> = {
  tasks: FiCheckCircle,
  quiz: FiBookOpen,
  score: FiAward,
  default: FiBarChart2,
};

export function StatsCard({ label, value, icon = 'default' }: StatsCardProps) {
  const IconComponent = iconMap[icon] ?? iconMap.default;

  return (
    <Stat
      px={6}
      py={6}
      bg={useColorModeValue('white', 'gray.800')}
      shadow="md"
      rounded="xl"
    >
      <Flex align="center" gap={4}>
        <Icon as={IconComponent} boxSize={8} color="brand.500" />
        <Box>
          <StatLabel fontSize="md" color={useColorModeValue('gray.600', 'gray.400')}>
            {label}
          </StatLabel>
          <StatNumber fontSize="lg">{value}</StatNumber>
        </Box>
      </Flex>
    </Stat>
  );
}
