import { Controller, Get, Query } from '@nestjs/common';
import { ScoresService } from './scores.service';

@Controller('scores')
export class ScoresController {
  constructor(private readonly scoresService: ScoresService) {}

  @Get('summary')
  getSummary(@Query('userId') userId = 'demo-user') {
    return this.scoresService.getScoreSummary(userId);
  }

  @Get('history')
  getHistory(
    @Query('userId') userId = 'demo-user',
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '10',
  ) {
    return this.scoresService.getScoreHistory(userId, Number(page), Number(pageSize));
  }

  @Get('leaderboard')
  getLeaderboard() {
    return this.scoresService.getLeaderboard();
  }

  @Get('medals')
  getMedals() {
    return this.scoresService.getMedals();
  }
}
