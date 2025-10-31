'use client';

import { Card, CardBody, CardHeader, Heading, Stack, Text } from '@chakra-ui/react';
import { ReactNode } from 'react';

interface CardSectionProps {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}

export function CardSection({ title, description, action, children }: CardSectionProps) {
  return (
    <Card bg="white" _dark={{ bg: 'gray.800', borderColor: 'gray.700' }} borderWidth="1px" borderColor="gray.100">
      <CardHeader display="flex" justifyContent="space-between" alignItems={{ base: 'stretch', md: 'center' }} flexDirection={{ base: 'column', md: 'row' }} gap={4}>
        <Stack spacing={1}>
          <Heading size="md">{title}</Heading>
          {description ? (
            <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
              {description}
            </Text>
          ) : null}
        </Stack>
        {action}
      </CardHeader>
      <CardBody>{children}</CardBody>
    </Card>
  );
}
