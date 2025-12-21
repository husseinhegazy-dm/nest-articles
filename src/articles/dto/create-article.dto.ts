
import { ApiProperty } from '@nestjs/swagger';
import { ArticleTypes } from '@prisma/client';
import { IsString, IsOptional, IsNotEmpty, IsEnum, IsArray, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateArticleDto {
  @ApiProperty({
    required: false,
    description: 'Required title for the article',
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    required: false,
    description: 'Optional description for the article',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    required: true,
    description: 'Type of the article',
    enum: ArticleTypes,
  })
  @IsNotEmpty()
  @IsEnum(ArticleTypes)
  type: ArticleTypes;

  @ApiProperty({
    required: false,
    description: 'Array of category IDs to associate with the article',
    type: [Number],
    example: [1, 2, 3],
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  categoryIds?: number[];
}