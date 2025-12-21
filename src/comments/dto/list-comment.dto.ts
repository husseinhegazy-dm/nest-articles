import { IntersectionType } from '@nestjs/swagger';
import { UpdateCommentDto } from './update-comment.dto';
import { PaginationWithFilterDto } from 'src/prisma/interface';

export class FilterAndPaginationCommentDto extends IntersectionType(
  UpdateCommentDto,
  PaginationWithFilterDto,
) {}
