'use client';

import {
  Badge,
  Box,
  Button,
  Divider,
  FormControl,
  FormLabel,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Stack,
  Textarea,
  useToast,
} from '@chakra-ui/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Attachment, DailyTask } from '../../lib/api';

interface TaskSubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: DailyTask | null;
  onSubmit: (
    taskId: string,
    payload: {
      attachments: Attachment[];
      description?: string;
      submissionId?: string;
    },
  ) => Promise<void>;
}

interface AttachmentFormState {
  url: string;
  title: string;
  type: Attachment['type'];
}

const createAttachmentState = (): AttachmentFormState => ({
  url: '',
  title: '',
  type: 'link',
});

export function TaskSubmissionModal({ isOpen, onClose, task, onSubmit }: TaskSubmissionModalProps) {
  const toast = useToast();
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<AttachmentFormState[]>([createAttachmentState()]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetState = useCallback(() => {
    setDescription('');
    setAttachments([createAttachmentState()]);
    setIsSubmitting(false);
  }, []);

  const existingSubmission = useMemo(() => task?.latestSubmission ?? null, [task]);

  useEffect(() => {
    if (!isOpen) {
      resetState();
      return;
    }

    if (existingSubmission) {
      setDescription(existingSubmission.description ?? '');
      if (existingSubmission.attachments.length) {
        setAttachments(
          existingSubmission.attachments.map((item) => ({
            url: item.url,
            title: item.title ?? '',
            type: item.type,
          })),
        );
      } else {
        setAttachments([createAttachmentState()]);
      }
    } else {
      resetState();
    }
  }, [isOpen, existingSubmission, resetState]);

  const handleAddAttachment = () => {
    setAttachments((prev) => [...prev, createAttachmentState()]);
  };

  const handleAttachmentChange = (index: number, field: keyof AttachmentFormState, value: string) => {
    setAttachments((prev) => {
      const next = [...prev];
      next[index] = {
        ...next[index],
        [field]: value,
      };
      return next;
    });
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleSubmit = async () => {
    if (!task) return;

    const validAttachments = attachments
      .filter((item) => item.url.trim())
      .map<Attachment>((item) => ({
        url: item.url.trim(),
        title: item.title.trim() || undefined,
        type: item.type,
      }));

    const payload = {
      attachments: validAttachments,
      description: description.trim() || undefined,
      submissionId: task.latestSubmission?.id,
    };

    if (!payload.attachments.length && !payload.description) {
      toast({
        title: '请填写提交内容',
        description: '至少提供一个附件或文字描述。',
        status: 'warning',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(task.id, payload);
      toast({
        title: task.latestSubmission ? '提交已更新' : '提交成功',
        status: 'success',
      });
      handleClose();
    } catch (err) {
      toast({
        title: '提交失败',
        description: err instanceof Error ? err.message : '请稍后重试',
        status: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="lg">
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton />
        <ModalHeader>
          {task ? (
            <Stack spacing={2}>
              <Box>
                {existingSubmission ? (
                  <Badge colorScheme="purple" mb={1}>已有提交</Badge>
                ) : null}
                <Stack spacing={1}>
                  <Box fontSize="sm" color="gray.500" _dark={{ color: 'gray.400' }}>
                    {new Date(task.deadline).toLocaleString()}
                  </Box>
                  <Box fontWeight="semibold">{task.title}</Box>
                </Stack>
              </Box>
            </Stack>
          ) : (
            '提交任务'
          )}
        </ModalHeader>
        <ModalBody>
          <Stack spacing={6}>
            <FormControl>
              <FormLabel>提交描述</FormLabel>
              <Textarea
                minH="120px"
                placeholder="描述本次提交的思路、亮点或需要 AI 重点关注的内容。"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </FormControl>

            <Stack spacing={4}>
              <Stack direction="row" justify="space-between" align="center">
                <FormLabel m={0}>相关附件</FormLabel>
                <Button size="sm" variant="outline" onClick={handleAddAttachment}>
                  添加附件
                </Button>
              </Stack>

              <Stack spacing={4}>
                {attachments.map((attachment, index) => (
                  <Box key={index} borderWidth="1px" borderRadius="lg" p={4}>
                    <Stack spacing={3}>
                      <FormControl>
                        <FormLabel>附件类型</FormLabel>
                        <Stack direction="row" spacing={3}>
                          {(['link', 'file', 'video'] as Attachment['type'][]).map((type) => (
                            <Button
                              key={type}
                              size="sm"
                              variant={attachment.type === type ? 'solid' : 'outline'}
                              colorScheme={attachment.type === type ? 'brand' : undefined}
                              onClick={() => handleAttachmentChange(index, 'type', type)}
                            >
                              {type === 'link' ? '链接' : type === 'file' ? '文件' : '视频'}
                            </Button>
                          ))}
                        </Stack>
                      </FormControl>

                      <FormControl>
                        <FormLabel>标题（可选）</FormLabel>
                        <Input
                          placeholder="为附件起个易懂的标题"
                          value={attachment.title}
                          onChange={(event) => handleAttachmentChange(index, 'title', event.target.value)}
                        />
                      </FormControl>

                      <FormControl isRequired>
                        <FormLabel>链接或路径</FormLabel>
                        <Input
                          placeholder="例如：https://example.com/resource.pdf"
                          value={attachment.url}
                          onChange={(event) => handleAttachmentChange(index, 'url', event.target.value)}
                        />
                      </FormControl>

                      {attachments.length > 1 ? (
                        <Button variant="outline" colorScheme="red" onClick={() => handleRemoveAttachment(index)}>
                          移除此附件
                        </Button>
                      ) : null}
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </Stack>

            {existingSubmission ? (
              <Box borderWidth="1px" borderRadius="lg" p={4}>
                <Stack spacing={2}>
                  <Box fontWeight="medium">上次提交摘要</Box>
                  <Box fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                    提交时间：{new Date(existingSubmission.submittedAt).toLocaleString()}
                  </Box>
                  {existingSubmission.description ? (
                    <Box fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                      {existingSubmission.description}
                    </Box>
                  ) : null}
                  {existingSubmission.aiReview ? (
                    <Box fontSize="sm" color="gray.600" _dark={{ color: 'gray.400' }}>
                      AI 评分：{existingSubmission.aiReview.score}，反馈：{existingSubmission.aiReview.feedback}
                    </Box>
                  ) : null}
                </Stack>
              </Box>
            ) : null}
          </Stack>
        </ModalBody>
        <Divider />
        <ModalFooter>
          <Stack direction="row" spacing={3}>
            <Button variant="ghost" onClick={handleClose} isDisabled={isSubmitting}>
              取消
            </Button>
            <Button colorScheme="brand" onClick={handleSubmit} isLoading={isSubmitting}>
              {existingSubmission ? '更新提交' : '提交' }
            </Button>
          </Stack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
