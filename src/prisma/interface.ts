import { ApiProperty } from '@nestjs/swagger';

export class FilterDTO {
  @ApiProperty({
    required: false,
  })
  sort?: string;

  @ApiProperty({
    required: false,
  })
  term?: string;

  @ApiProperty({
    required: false,
  })
  select?: string;

  @ApiProperty({
    required: false,
  })
  id?: string;

  @ApiProperty({
    required: false,
  })
  count?: string | boolean;

  @ApiProperty({
    required: false,
  })
  embed?: string;

  @ApiProperty({
    required: false,
  })
  startDate?: string;

  @ApiProperty({
    required: false,
  })
  endDate?: string;
}

export class PaginationWithFilterDto extends FilterDTO {
  @ApiProperty({
    required: false,
  })
  page?: number;

  @ApiProperty({
    required: false,
  })
  limit?: number;
}
