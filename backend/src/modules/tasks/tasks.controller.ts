import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { TasksService, Attachment } from './tasks.service';

interface SubmissionPayload {
  userId: string;
  attachments: Attachment[];
  description?: string;
}

interface ReviewPayload {
  score: number;
  feedback: string;
}

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get('daily')
  getDailyTasks(@Query('date') date?: string) {
    return this.tasksService.getDailyTasks(date);
  }

  @Get(':taskId')
  getTaskDetail(@Param('taskId') taskId: string) {
    return this.tasksService.getTaskById(taskId);
  }

  @Post(':taskId/submissions')
  createSubmission(
    @Param('taskId') taskId: string,
    @Body() payload: SubmissionPayload,
  ) {
    return this.tasksService.createSubmission(taskId, payload.userId, {
      attachments: payload.attachments,
      description: payload.description,
    });
  }

  @Put(':taskId/submissions/:submissionId')
  updateSubmission(
    @Param('taskId') taskId: string,
    @Param('submissionId') submissionId: string,
    @Body() payload: SubmissionPayload,
  ) {
    return this.tasksService.updateSubmission(taskId, submissionId, payload.userId, {
      attachments: payload.attachments,
      description: payload.description,
    });
  }

  @Post(':taskId/submissions/:submissionId/review')
  reviewSubmission(
    @Param('taskId') taskId: string,
    @Param('submissionId') submissionId: string,
    @Body() payload: ReviewPayload,
  ) {
    return this.tasksService.reviewSubmission(taskId, submissionId, payload);
  }
}
