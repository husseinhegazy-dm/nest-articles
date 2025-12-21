import { IntersectionType } from '@nestjs/swagger';
import { UpdateCategoryDto } from './update-category.dto';
import { PaginationWithFilterDto } from 'src/prisma/interface';

export class FilterAndPaginationCategoryDto extends IntersectionType(
  UpdateCategoryDto,
  PaginationWithFilterDto,
) {}
