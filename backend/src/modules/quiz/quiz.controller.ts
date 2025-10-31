import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { QuizService } from './quiz.service';

interface AnswerPayload {
  userId: string;
  answers: string[];
  date?: string;
}

interface FixPayload {
  userId: string;
  correctionText: string;
  attachmentUrl?: string;
}

@Controller('quiz')
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Get('daily')
  getDailyQuiz(
    @Query('userId') userId = 'demo-user',
    @Query('date') date?: string,
  ) {
    return this.quizService.getDailyQuiz(userId, date);
  }

  @Post('daily/:questionId/answer')
  submitAnswer(
    @Param('questionId') questionId: string,
    @Body() payload: AnswerPayload,
  ) {
    return this.quizService.submitAnswer(payload.userId, questionId, {
      answers: payload.answers,
    });
  }

  @Get('wrong-book')
  getWrongBook(
    @Query('userId') userId = 'demo-user',
    @Query('status') status?: 'pending' | 'fixed' | 'expired',
  ) {
    return this.quizService.getWrongBook(userId, status);
  }

  @Post('wrong-book/:wrongId/fix')
  submitFix(
    @Param('wrongId') wrongId: string,
    @Body() payload: FixPayload,
  ) {
    return this.quizService.submitFix(payload.userId, wrongId, {
      correctionText: payload.correctionText,
      attachmentUrl: payload.attachmentUrl,
    });
  }
}
