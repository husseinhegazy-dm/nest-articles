import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { UpdateArticleDto } from './update-article.dto';
import { PaginationWithFilterDto } from 'src/prisma/interface';
import { Transform, Type } from 'class-transformer';
import { IsArray, IsNumber, IsOptional } from 'class-validator';

export class FilterAndPaginationArticlesDto extends IntersectionType(
  UpdateArticleDto,
  PaginationWithFilterDto,
) {
  @ApiProperty({
    required: false,
    description: 'Array of category IDs to filter by (accepts single value, array, number, or string)',
    type: [Number],
    example: [1, 2, 3],
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null) {
      return undefined;
    }
    // Convert single value to array
    const array = Array.isArray(value) ? value : [value];
    // Convert each item to number
    return array.map((item) => (typeof item === 'string' ? parseInt(item, 10) : Number(item)));
  })
  @IsArray()
  @IsNumber({}, { each: true })
  categoryIds?: number[];
}
