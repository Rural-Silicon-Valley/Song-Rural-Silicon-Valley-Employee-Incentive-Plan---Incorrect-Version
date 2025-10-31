'use client';

import {
  Avatar,
  Badge,
  Box,
  Divider,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  Heading,
  Icon,
  Link,
  Stack,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { FiBook, FiClock, FiFileText, FiLink, FiUsers } from 'react-icons/fi';
import NextLink from 'next/link';
import { Attachment, TaskDetail } from '../../lib/api';
import { LoadingState } from '../ui/loading-state';

interface TaskDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  task: TaskDetail | null;
  loading?: boolean;
}

function AttachmentList({ attachments }: { attachments: Attachment[] }) {
  if (!attachments.length) return null;

  return (
    <Stack spacing={3}>
      {attachments.map((attachment, index) => (
        <Flex key={`${attachment.url}-${index}`} align="center" gap={3}>
          <Icon as={attachment.type === 'file' ? FiFileText : attachment.type === 'video' ? FiUsers : FiLink} />
          <Link
            as={NextLink}
            href={attachment.url}
            isExternal
            color="brand.500"
            fontWeight="medium"
          >
            {attachment.title ?? '相关资源'}
          </Link>
        </Flex>
      ))}
    </Stack>
  );
}

export function TaskDetailDrawer({ isOpen, onClose, task, loading }: TaskDetailDrawerProps) {
  const borderColor = useColorModeValue('gray.100', 'gray.700');

  return (
    <Drawer isOpen={isOpen} placement="right" onClose={onClose} size="lg">
      <DrawerOverlay />
      <DrawerContent>
        <DrawerCloseButton />
        <DrawerHeader borderBottomWidth="1px">任务详情</DrawerHeader>
        <DrawerBody>
          {loading || !task ? (
            <LoadingState rows={3} />
          ) : (
            <Stack spacing={6}>
              <Stack spacing={3}>
                <Heading size="md">{task.title}</Heading>
                <Text color="gray.600" _dark={{ color: 'gray.400' }}>{task.description}</Text>
                <Flex align="center" gap={3} color="gray.600" _dark={{ color: 'gray.400' }}>
                  <Icon as={FiClock} />
                  <Text>截止时间：{new Date(task.deadline).toLocaleString()}</Text>
                </Flex>
                <Badge alignSelf="flex-start" colorScheme={task.status === 'reviewed' ? 'green' : task.status === 'submitted' ? 'yellow' : 'gray'}>
                  {task.status === 'pending' ? '待提交' : task.status === 'submitted' ? '待评审' : '已评审'}
                </Badge>
              </Stack>

              <Box borderWidth="1px" borderRadius="xl" borderColor={borderColor} p={6}>
                <Stack spacing={4}>
                  <Heading size="sm" display="flex" alignItems="center" gap={2}>
                    <Icon as={FiBook} />
                    任务模板
                  </Heading>
                  <Stack spacing={3}>
                    <Box>
                      <Heading size="xs" mb={2}>任务目标</Heading>
                      <Stack spacing={2}>
                        {task.template.objectives.map((objective, index) => (
                          <Text key={index} color="gray.600" _dark={{ color: 'gray.400' }}>
                            • {objective}
                          </Text>
                        ))}
                      </Stack>
                    </Box>
                    <Box>
                      <Heading size="xs" mb={2}>交付标准</Heading>
                      <Stack spacing={2}>
                        {task.template.deliverables.map((item, index) => (
                          <Text key={index} color="gray.600" _dark={{ color: 'gray.400' }}>
                            • {item}
                          </Text>
                        ))}
                      </Stack>
                    </Box>
                    <Box>
                      <Heading size="xs" mb={2}>评审标准</Heading>
                      <Stack spacing={2}>
                        {task.template.evaluationCriteria.map((item, index) => (
                          <Text key={index} color="gray.600" _dark={{ color: 'gray.400' }}>
                            • {item}
                          </Text>
                        ))}
                      </Stack>
                    </Box>
                    <Box>
                      <Heading size="xs" mb={2}>参考资源</Heading>
                      <AttachmentList attachments={task.template.referenceResources} />
                    </Box>
                  </Stack>
                </Stack>
              </Box>

              <Stack spacing={4}>
                <Heading size="sm" display="flex" alignItems="center" gap={2}>
                  <Icon as={FiUsers} />
                  AI 评审与提交记录
                </Heading>
                {!task.submissions.length ? (
                  <Box borderWidth="1px" borderRadius="xl" borderColor={borderColor} p={6}>
                    <Text color="gray.600" _dark={{ color: 'gray.400' }}>还没有提交记录。</Text>
                  </Box>
                ) : (
                  <Stack spacing={4}>
                    {task.submissions.map((submission) => (
                      <Box key={submission.id} borderWidth="1px" borderRadius="xl" borderColor={borderColor} p={6}>
                        <Stack spacing={3}>
                          <Flex align="center" justify="space-between">
                            <Flex align="center" gap={3}>
                              <Avatar size="sm" name={submission.userId} />
                              <Stack spacing={0}>
                                <Text fontWeight="medium">{submission.userId}</Text>
                                <Text fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                                  提交时间：{new Date(submission.submittedAt).toLocaleString()}
                                </Text>
                              </Stack>
                            </Flex>
                            {submission.aiReview ? (
                              <Badge colorScheme="purple">AI 评分：{submission.aiReview.score}</Badge>
                            ) : null}
                          </Flex>

                          {submission.description ? (
                            <Text color="gray.700" _dark={{ color: 'gray.300' }}>{submission.description}</Text>
                          ) : null}

                          {submission.attachments.length ? (
                            <AttachmentList attachments={submission.attachments} />
                          ) : null}

                          {submission.aiReview ? (
                            <Box borderTopWidth="1px" borderColor={borderColor} pt={3}>
                              <Heading size="xs" mb={1}>AI 评审反馈</Heading>
                              <Text color="gray.600" _dark={{ color: 'gray.400' }}>{submission.aiReview.feedback}</Text>
                            </Box>
                          ) : null}
                        </Stack>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Stack>
            </Stack>
          )}
        </DrawerBody>
        <DrawerFooter borderTopWidth="1px">
          <Text fontSize="sm" color="gray.500" _dark={{ color: 'gray.400' }}>
            查看任务模板与历史，帮助你获得 AI 高分评审。
          </Text>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
