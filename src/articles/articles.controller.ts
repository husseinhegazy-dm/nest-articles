import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  Param,
  Query,
} from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { FilterAndPaginationArticlesDto } from './dto/list-article.dto';
import { BulkAssignCategoriesDto, CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  async findAll(@Query() query: FilterAndPaginationArticlesDto) {
    return this.articlesService.findAll(query);
  }

  @Post()
  async create(@Body() createArticleDto: CreateArticleDto) {
    return this.articlesService.create(createArticleDto);
  }

  @Delete()
  async deleteMany(@Body('ids') ids: number[]) {
    return this.articlesService.deleteMany(ids);
  }

  @Patch(':id')
  async updateOne(
    @Body() updateArticleDto: UpdateArticleDto,
    @Param('id') id: string,
  ) {
    return this.articlesService.updateOne(+id, updateArticleDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.articlesService.findOne(+id);
  }

  @Delete(':id')
  async deleteOne(@Param('id') id: string) {
    return this.articlesService.deleteOne(+id);
  }

  @Post('bulk-assign-categories')
  async bulkAssignCategories(@Body() bulkAssignCategoriesDto: BulkAssignCategoriesDto) {
    return this.articlesService.bulkAssignCategories(bulkAssignCategoriesDto);
  }
}
