import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Req, UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get('books/:bookId/reviews')
  findForBook(@Param('bookId', ParseIntPipe) bookId: number) {
    return this.reviewsService.findForBook(bookId);
  }

  @Post('books/:bookId/reviews')
  @UseGuards(JwtAuthGuard)
  upsert(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Req() req: { user: { id: number } },
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.upsert(bookId, req.user.id, dto);
  }

  @Delete('reviews/:id')
  @UseGuards(JwtAuthGuard)
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { id: number; role: Role } },
  ) {
    return this.reviewsService.remove(id, req.user);
  }
}