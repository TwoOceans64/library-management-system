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

@Controller('borrow-requests')
export class BorrowRequestsController {
  constructor(
    private readonly borrowRequestsService: BorrowRequestsService,
  ) {}

  @Post()
  create(@Body() dto: CreateBorrowRequestDto) {
    // Replace 1 with the JWT user id once auth is wired in
    return this.borrowRequestsService.create(1, dto);
  }

  @Get('/admin')
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  @Patch('/admin/:id')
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