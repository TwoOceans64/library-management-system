import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller()
export class BorrowRequestsController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
  ) {}

  @Post('borrow-requests')
  create(@Body() dto: CreateBorrowRequestDto) {
    return this.borrowRequestsService.create(1, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/borrow-requests')
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Patch('admin/borrow-requests/:id')
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: BorrowStatus,
  ) {
    return this.borrowRequestsService.updateStatus(
      Number(id),
      status,
    );
  }
}