import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller()
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  // Any logged-in user can book a space; the booking belongs to them
  @UseGuards(JwtAuthGuard)
  @Post('bookings')
  create(
    @Req() req: { user: { id: number } },
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(req.user.id, dto);
  }

  // Librarians only
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  @Get('admin/bookings')
  findAll() {
    return this.bookingsService.findAll();
  }
}