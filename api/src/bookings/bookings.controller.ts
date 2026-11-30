import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller()
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  @Post('bookings')
  create(@Body() dto: CreateBookingDto) {
    return this.bookingsService.create(1, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/bookings')
  findAll() {
    return this.bookingsService.findAll();
  }
}