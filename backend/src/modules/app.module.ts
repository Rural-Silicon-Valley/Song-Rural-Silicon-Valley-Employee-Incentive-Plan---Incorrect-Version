import { Controller, Get, Module } from '@nestjs/common';
import { DashboardController } from './dashboard/dashboard.controller';
import { DashboardService } from './dashboard/dashboard.service';
import { TasksController } from './tasks/tasks.controller';
import { TasksService } from './tasks/tasks.service';
import { ScoresController } from './scores/scores.controller';
import { ScoresService } from './scores/scores.service';
import { NotificationsController } from './notifications/notifications.controller';
import { NotificationsService } from './notifications/notifications.service';
import { QuizController } from './quiz/quiz.controller';
import { QuizService } from './quiz/quiz.service';

@Controller()
class AppController {
  @Get()
  root() {
    return {
      message: 'Village Silicon backend is running',
      routes: {
        dashboard: '/dashboard/summary',
        quiz: '/quiz/daily',
        tasks: '/tasks/daily',
        notifications: '/notifications',
        scores: '/scores/summary',
      },
    };
  }
}

@Module({
  imports: [],
  controllers: [
  AppController,
  DashboardController,
    TasksController,
    ScoresController,
    NotificationsController,
    QuizController,
  ],
  providers: [
    DashboardService,
    ScoresService,
    NotificationsService,
    TasksService,
    QuizService,
  ],
})
export class AppModule {}
