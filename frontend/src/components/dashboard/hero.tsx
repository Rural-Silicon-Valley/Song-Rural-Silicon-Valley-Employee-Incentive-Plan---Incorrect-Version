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
import Image from 'next/image';
import type { LandingContent } from '../../lib/api';

interface HeroProps {
  content: LandingContent['hero'];
}

export function Hero({ content }: HeroProps) {
  const bgGradient = useColorModeValue(
    'linear-gradient(135deg, #e0f2ff 0%, #f5f7fa 100%)',
    'linear-gradient(135deg, #0f172a 0%, #1f2937 100%)'
  );
  const heroSrc = useColorModeValue(content.media.light, content.media.dark);

  return (
    <Box as="section" bg={bgGradient} py={{ base: 16, md: 24 }}>
      <Flex
        direction={{ base: 'column', lg: 'row' }}
        align="center"
        justify="space-between"
        maxW="6xl"
        mx="auto"
        px={{ base: 4, md: 8 }}
        gap={10}
      >
        <Stack spacing={6} maxW="lg">
          <Text
            fontWeight="semibold"
            fontSize="sm"
            textTransform="uppercase"
            letterSpacing="wide"
            color={useColorModeValue('brand.600', 'brand.300')}
          >
            {content.badge}
          </Text>
          <Heading size={{ base: '2xl', md: '3xl' }} lineHeight="1.1">
            {content.title}
          </Heading>
          <Text fontSize="lg" color={useColorModeValue('gray.700', 'gray.300')}>
            {content.description}
          </Text>
          <Stack direction={{ base: 'column', sm: 'row' }} spacing={4}>
            <Button
              as={Link}
              href={content.primaryAction.href}
              colorScheme="brand"
              size="lg"
              px={8}
            >
              {content.primaryAction.label}
            </Button>
            <Button as={Link} href={content.secondaryAction.href} size="lg" variant="outline">
              {content.secondaryAction.label}
            </Button>
          </Stack>
        </Stack>
        <Box
          flex="1"
          w="full"
          rounded="3xl"
          overflow="hidden"
          shadow="2xl"
        >
          <Box position="relative" w="full" h={{ base: '240px', md: '320px', lg: '360px' }}>
            <Image
              src={heroSrc}
              alt={content.media.alt}
              fill
              priority
              style={{ objectFit: 'cover' }}
            />
          </Box>
        </Box>
      </Flex>
    </Box>
  );
}
