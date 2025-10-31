import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

interface MarkReadPayload {
  userId: string;
}

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  getNotifications(
    @Query('userId') userId = 'demo-user',
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '10',
  ) {
    return this.notificationsService.getNotifications(userId, Number(page), Number(pageSize));
  }

  @Post(':notificationId/read')
  markAsRead(
    @Param('notificationId') notificationId: string,
    @Body() payload: MarkReadPayload,
  ) {
    return this.notificationsService.markAsRead(payload.userId, notificationId);
  }
}
