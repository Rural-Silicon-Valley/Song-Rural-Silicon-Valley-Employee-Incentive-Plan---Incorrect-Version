'use client';

import {
  Box,
  Grid,
  GridItem,
  Heading,
  Icon,
  Stack,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { FiAward, FiBookOpen, FiGift, FiMonitor, FiTrendingUp, FiUsers } from 'react-icons/fi';
import type { LandingContent } from '../../lib/api';

const featureIconMap: Record<string, React.ComponentType> = {
  motivation: FiTrendingUp,
  ai: FiMonitor,
  ranking: FiAward,
  analytics: FiUsers,
  rewards: FiGift,
  mentorship: FiBookOpen,
};

interface FeatureGridProps {
  content: LandingContent['features'];
}

export function FeatureGrid({ content }: FeatureGridProps) {
  const cardBg = useColorModeValue('white', 'gray.800');
  const cardBorder = useColorModeValue('gray.100', 'gray.700');
  const accentColor = useColorModeValue('gray.600', 'gray.400');
  const sectionBg = useColorModeValue('gray.50', 'gray.900');
  const headingMuted = useColorModeValue('gray.600', 'gray.300');

  return (
    <Box as="section" py={{ base: 16, md: 20 }} bg={sectionBg}>
      <Stack spacing={6} maxW="6xl" mx="auto" px={{ base: 4, md: 8 }}>
        <Stack spacing={3} textAlign="center">
          <Text fontWeight="semibold" fontSize="sm" letterSpacing="wide" color="brand.500">
            功能亮点
          </Text>
          <Heading size={{ base: 'xl', md: '2xl' }}>一站式学习驱动引擎</Heading>
          <Text fontSize="lg" color={headingMuted}>
            将打卡、题库、积分与成长激励融入日常，让学习成果实时可见。
          </Text>
        </Stack>

        <Grid
          templateColumns={{ base: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}
          gap={6}
        >
          {content.map((feature) => {
            const IconComponent = featureIconMap[feature.icon] ?? FiUsers;
            return (
            <GridItem
              key={feature.title}
              borderWidth="1px"
              borderColor={cardBorder}
              bg={cardBg}
              rounded="2xl"
              shadow="md"
              p={6}
              transition="all 0.2s ease"
              _hover={{ shadow: 'xl', transform: 'translateY(-4px)' }}
            >
              <Stack spacing={4}>
                <Icon as={IconComponent} boxSize={10} color="brand.500" />
                <Heading size="md">{feature.title}</Heading>
                <Text color={accentColor}>{feature.description}</Text>
              </Stack>
            </GridItem>
          );
          })}
        </Grid>
      </Stack>
    </Box>
  );
}
