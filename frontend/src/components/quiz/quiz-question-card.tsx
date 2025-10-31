'use client';

import {
  Badge,
  Box,
  Button,
  Checkbox,
  CheckboxGroup,
  Flex,
  Heading,
  Icon,
  Radio,
  RadioGroup,
  Stack,
  Tag,
  Text,
  Wrap,
  WrapItem,
} from '@chakra-ui/react';
import { ReactNode } from 'react';
import { FiAlertTriangle, FiCheckCircle, FiInfo } from 'react-icons/fi';
import { DailyQuizItem } from '../../lib/api';

interface QuizQuestionCardProps {
  question: DailyQuizItem;
  selectedOptions: string[];
  onSelect: (next: string[]) => void;
  onSubmit: () => void;
  onReset?: () => void;
  submitting?: boolean;
}

function DifficultyBadge({ difficulty }: { difficulty: DailyQuizItem['difficulty'] }) {
  const scheme =
    difficulty === 'easy' ? 'green' : difficulty === 'medium' ? 'yellow' : 'red';
  const label = difficulty === 'easy' ? '简单' : difficulty === 'medium' ? '中等' : '困难';
  return <Badge colorScheme={scheme}>{label}</Badge>;
}

function QuestionStatus({
  status,
  isCorrect,
}: Pick<DailyQuizItem, 'status' | 'isCorrect'>) {
  if (status !== 'answered') {
    return <Badge colorScheme="purple">待作答</Badge>;
  }

  if (isCorrect) {
    return (
      <Badge colorScheme="green" display="inline-flex" alignItems="center" gap={1}>
        <Icon as={FiCheckCircle} />
        答对啦
      </Badge>
    );
  }

  return (
    <Badge colorScheme="red" display="inline-flex" alignItems="center" gap={1}>
      <Icon as={FiAlertTriangle} />
      再接再厉
    </Badge>
  );
}

export function QuizQuestionCard({
  question,
  selectedOptions,
  onSelect,
  onSubmit,
  onReset,
  submitting,
}: QuizQuestionCardProps) {
  const hasAnswered = question.status === 'answered';
  const hasSelected = selectedOptions.length > 0;

  const renderOptions = (): ReactNode => {
    if (question.type === 'multiple') {
      return (
        <CheckboxGroup value={selectedOptions} onChange={(values) => onSelect(values as string[])}>
          <Stack spacing={3}>
            {question.options.map((option) => (
              <Checkbox key={option.key} value={option.key} isDisabled={hasAnswered}>
                <Text fontWeight="medium">{option.label}</Text>
              </Checkbox>
            ))}
          </Stack>
        </CheckboxGroup>
      );
    }

    return (
      <RadioGroup value={selectedOptions[0] ?? ''} onChange={(value) => onSelect([value])}>
        <Stack spacing={3}>
          {question.options.map((option) => (
            <Radio key={option.key} value={option.key} isDisabled={hasAnswered}>
              <Text fontWeight="medium">{option.label}</Text>
            </Radio>
          ))}
        </Stack>
      </RadioGroup>
    );
  };

  return (
    <Box borderWidth="1px" borderRadius="xl" p={6} bg="white" borderColor="gray.100" _dark={{ bg: 'gray.800', borderColor: 'gray.700' }}>
      <Stack spacing={5}>
        <Stack spacing={3}>
          <Flex justify="space-between" align="center" gap={4} wrap="wrap">
            <Stack spacing={1}>
              <Heading size="md">{question.stem}</Heading>
              <Wrap spacing={2}>
                <WrapItem>
                  <DifficultyBadge difficulty={question.difficulty} />
                </WrapItem>
                <WrapItem>
                  <QuestionStatus status={question.status} isCorrect={question.isCorrect} />
                </WrapItem>
                {question.knowledgeTags.map((tag) => (
                  <WrapItem key={tag}>
                    <Tag size="sm" variant="subtle" colorScheme="blue">
                      #{tag}
                    </Tag>
                  </WrapItem>
                ))}
              </Wrap>
            </Stack>
          </Flex>

          <Stack spacing={4}>{renderOptions()}</Stack>
        </Stack>

        <Flex justify="space-between" align="center" wrap="wrap" gap={3}>
          <Flex align="center" gap={2} color="gray.600" _dark={{ color: 'gray.400' }} fontSize="sm">
            <Icon as={FiInfo} />
            <Text>
              {question.type === 'multiple'
                ? '可多选，选择所有符合的选项。'
                : '单选题，仅选择一个最优答案。'}
            </Text>
          </Flex>

          <Flex gap={3}>
            {hasAnswered && onReset ? (
              <Button variant="outline" onClick={onReset}>
                再练一次
              </Button>
            ) : null}
            <Button
              colorScheme="brand"
              onClick={onSubmit}
              isDisabled={!hasSelected || hasAnswered}
              isLoading={submitting}
            >
              提交答案
            </Button>
          </Flex>
        </Flex>

        {hasAnswered ? (
          <Box borderWidth="1px" borderRadius="lg" p={4} borderColor="gray.100" _dark={{ borderColor: 'gray.700' }}>
            <Stack spacing={2}>
              <Text fontWeight="medium">
                正确答案：
                {(() => {
                  const correctKeys = question.correctAnswer ?? [];
                  if (!correctKeys.length) {
                    return '请查看解析了解正确选项';
                  }
                  const correctLabels = correctKeys
                    .map((key) => question.options.find((option) => option.key === key)?.label)
                    .filter((label): label is string => Boolean(label));
                  return correctLabels.length ? correctLabels.join(' / ') : '请查看解析了解正确选项';
                })()}
              </Text>
              {question.submittedAnswer ? (
                <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                  我的答案：{question.submittedAnswer.map((key) => {
                    const option = question.options.find((item) => item.key === key);
                    return option ? option.label : key;
                  }).join(' / ')}
                </Text>
              ) : null}
              {question.explanation ? (
                <Box fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                  <Text mb={1} fontWeight="medium">解析</Text>
                  <Text whiteSpace="pre-wrap">{question.explanation}</Text>
                </Box>
              ) : null}
            </Stack>
          </Box>
        ) : null}
      </Stack>
    </Box>
  );
}
