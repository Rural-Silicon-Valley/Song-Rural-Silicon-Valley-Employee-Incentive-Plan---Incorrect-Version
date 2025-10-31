import { Controller, Get } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  getSummary() {
    return this.dashboardService.getSummary();
  }

  @Get('quick-links')
  getQuickLinks() {
    return this.dashboardService.getQuickLinks();
  }

  @Get('landing-content')
  getLandingContent() {
    return this.dashboardService.getLandingContent();
  }
}
