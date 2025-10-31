'use client';

import {
  Box,
  Flex,
  Heading,
  Stack,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import type { LandingContent } from '../../lib/api';

interface WorkflowTimelineProps {
  content: LandingContent['workflow'];
}

export function WorkflowTimeline({ content }: WorkflowTimelineProps) {
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const textMuted = useColorModeValue('gray.600', 'gray.400');

  return (
    <Box as="section" py={{ base: 16, md: 20 }}>
      <Stack maxW="5xl" mx="auto" px={{ base: 4, md: 8 }} spacing={10}>
        <Stack spacing={3} textAlign="center">
          <Heading size={{ base: 'xl', md: '2xl' }}>从签到到成长的闭环体验</Heading>
          <Text fontSize="lg" color={textMuted}>
            规范流程 × 游戏化激励，让学习不再是孤岛。
          </Text>
        </Stack>

        <Stack spacing={6} position="relative" pl={{ base: 4, md: 10 }}>
          <Box
            position="absolute"
            left={{ base: 2, md: 6 }}
            top={0}
            bottom={0}
            width="2px"
            bg={borderColor}
          />

          {content.map((item, index) => (
            <Flex key={item.title} align="flex-start" gap={6} position="relative">
              <Box
                position="absolute"
                left={{ base: -2, md: -6 }}
                top="8px"
                width="12px"
                height="12px"
                borderRadius="full"
                bg="brand.500"
              />
              <Stack spacing={2} pl={{ base: 0, md: 2 }}>
                <Text
                  fontSize="sm"
                  fontWeight="semibold"
                  color="brand.500"
                >
                  Step {index + 1}
                </Text>
                <Heading size="md">{item.title}</Heading>
                <Text color={textMuted}>{item.description}</Text>
              </Stack>
            </Flex>
          ))}
        </Stack>
      </Stack>
    </Box>
  );
}
