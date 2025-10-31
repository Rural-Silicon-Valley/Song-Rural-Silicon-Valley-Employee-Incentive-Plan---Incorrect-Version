'use client';

import { Box, Skeleton, SkeletonText, Stack } from '@chakra-ui/react';
import { ReactNode } from 'react';

interface LoadingStateProps {
  rows?: number;
  children?: ReactNode;
}

export function LoadingState({ rows = 3, children }: LoadingStateProps) {
  return (
    <Stack spacing={4}>
      {Array.from({ length: rows }).map((_, index) => (
        <Box
          key={index}
          borderWidth="1px"
          borderRadius="xl"
          borderColor="gray.100"
          p={6}
          bg="white"
          _dark={{ bg: 'gray.800', borderColor: 'gray.700' }}
        >
          <Skeleton height="20px" width="40%" mb={4} />
          <SkeletonText mt="4" noOfLines={3} spacing="4" skeletonHeight="3" />
        </Box>
      ))}
      {children}
    </Stack>
  );
}
