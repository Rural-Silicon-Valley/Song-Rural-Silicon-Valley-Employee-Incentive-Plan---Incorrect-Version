"use client";

import { useEffect, useState } from 'react';
import {
  Box,
  Container,
  SimpleGrid,
  Stack,
  Heading,
  Text,
  Button,
  Spinner,
  Center,
} from '@chakra-ui/react';
import {
  fetchDashboardQuickLinks,
  fetchDashboardSummary,
  fetchLandingContent,
  DashboardSummary,
  QuickLink,
  LandingContent,
} from '../lib/api';
import { StatsCard } from '../components/stats-cards';
import { Hero } from '../components/dashboard/hero';
import { FeatureGrid } from '../components/dashboard/feature-grid';
import { WorkflowTimeline } from '../components/dashboard/workflow-timeline';
import { CtaBanner } from '../components/dashboard/cta-banner';
import Link from 'next/link';

export default function HomePage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [quickLinks, setQuickLinks] = useState<QuickLink[]>([]);
  const [landingContent, setLandingContent] = useState<LandingContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const [summaryData, quickLinksData, landingData] = await Promise.all([
          fetchDashboardSummary(),
          fetchDashboardQuickLinks(),
          fetchLandingContent(),
        ]);
        if (!active) return;
        setSummary(summaryData);
        setQuickLinks(quickLinksData);
        setLandingContent(landingData);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : '无法加载仪表盘数据');
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <Center py={20}>
        <Stack spacing={3} textAlign="center">
          <Heading size="md">仪表盘加载失败</Heading>
          <Text color="gray.600" _dark={{ color: 'gray.400' }}>{error}</Text>
        </Stack>
      </Center>
    );
  }

  if (!summary || !landingContent) {
    return (
      <Center py={20}>
        <Spinner size="lg" thickness="4px" color="brand.500" />
      </Center>
    );
  }

  const stats = [
    { label: summary.tasks.label, value: summary.tasks.value, icon: 'tasks' as const },
    { label: summary.quiz.label, value: summary.quiz.value, icon: 'quiz' as const },
    { label: summary.score.label, value: summary.score.value, icon: 'score' as const },
  ];

  return (
    <Box>
      <Hero content={landingContent.hero} />

      <Container maxW="6xl" py={{ base: 16, md: 20 }}>
        <Stack spacing={10}>
          <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
            {stats.map((stat) => (
              <StatsCard key={stat.label} label={stat.label} value={stat.value} icon={stat.icon} />
            ))}
          </SimpleGrid>

          <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
            {quickLinks.map((link) => (
              <Box
                key={link.title}
                bg="white"
                _dark={{ bg: 'gray.800', borderColor: 'gray.700' }}
                shadow="md"
                rounded="xl"
                p={6}
                borderWidth="1px"
                borderColor="gray.100"
              >
                <Stack spacing={3}>
                  <Heading size="md">{link.title}</Heading>
                  <Text color="gray.600" _dark={{ color: 'gray.400' }}>
                    {link.description}
                  </Text>
                </Stack>
                <Button
                  as={Link}
                  href={link.action}
                  mt={6}
                  colorScheme="brand"
                  variant="solid"
                  width="100%"
                >
                  {link.cta}
                </Button>
              </Box>
            ))}
          </SimpleGrid>
        </Stack>
      </Container>

      <FeatureGrid content={landingContent.features} />
      <WorkflowTimeline content={landingContent.workflow} />
      <CtaBanner content={landingContent.callToAction} />
    </Box>
  );
}
