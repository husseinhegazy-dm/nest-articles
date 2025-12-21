import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsInt } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({
    required: true,
    description: 'Required text for the comment',
  })
  @IsNotEmpty()
  @IsString()
  text: string;

  @ApiProperty({
    required: true,
    description: 'Required articleId for the comment',
  })
  @IsNotEmpty()
  @IsInt()
  articleId: number;
}
