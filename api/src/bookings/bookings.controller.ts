import {
  Body,
  Controller,
  Get,
  Post,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  @Post()
  create(@Body() dto: CreateBookingDto) {
    // Replace 1 with the JWT user id once auth is wired in
    return this.bookingsService.create(1, dto);
  }

  @Get('/admin')
  findAll() {
    return this.bookingsService.findAll();
  }
}