'use client';

import {
  Box,
  Button,
  Flex,
  Heading,
  Stack,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import Link from 'next/link';
import type { LandingContent } from '../../lib/api';

interface CtaBannerProps {
  content: LandingContent['callToAction'];
}

export function CtaBanner({ content }: CtaBannerProps) {
  return (
    <Box as="section" py={{ base: 16, md: 20 }}>
      <Box
        maxW="6xl"
        mx="auto"
        px={{ base: 4, md: 8 }}
      >
        <Flex
          direction={{ base: 'column', md: 'row' }}
          align={{ base: 'flex-start', md: 'center' }}
          justify="space-between"
          gap={6}
          bg={useColorModeValue('brand.600', 'brand.400')}
          color={useColorModeValue('white', 'gray.900')}
          rounded="2xl"
          shadow="xl"
          px={{ base: 6, md: 10 }}
          py={{ base: 10, md: 12 }}
        >
          <Stack spacing={3} maxW="2xl">
            <Heading size="lg">{content.title}</Heading>
            <Text fontSize="lg">{content.description}</Text>
          </Stack>
          <Stack direction={{ base: 'column', sm: 'row' }} spacing={3}>
            <Button as={Link} href={content.primaryAction.href} size="lg" colorScheme="whiteAlpha">
              {content.primaryAction.label}
            </Button>
            <Button as={Link} href={content.secondaryAction.href} size="lg" variant="outline">
              {content.secondaryAction.label}
            </Button>
          </Stack>
        </Flex>
      </Box>
    </Box>
  );
}
