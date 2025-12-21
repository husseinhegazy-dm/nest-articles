
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    required: true,
    description: 'Required name for the category',
  })
  @IsNotEmpty()
  @IsString()
  name: string;
}
