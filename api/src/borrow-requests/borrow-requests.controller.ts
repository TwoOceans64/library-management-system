import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';

@Controller()
export class BorrowRequestsController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
  ) {}

  @Post('borrow-requests')
  create(@Body() dto: CreateBorrowRequestDto) {
    // Replace 1 with authenticated user id once JWT auth is wired in
    return this.borrowRequestsService.create(1, dto);
  }

  @Get('admin/borrow-requests')
  findAll() {
    return this.borrowRequestsService.findAll();
  }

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