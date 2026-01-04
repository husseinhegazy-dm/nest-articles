import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FilterAndPaginationArticlesDto } from './dto/list-article.dto';
import {
  BulkAssignCategoriesDto,
  CreateArticleDto,
} from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { FilterService } from 'src/prisma/filter.provider';
import { ENTITIES } from 'src/prisma/models.constant';
import { paginator } from 'src/prisma/pagination.provider';
import { SortService } from 'src/prisma/sort.provider';

@Injectable()
export class ArticlesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: FilterAndPaginationArticlesDto) {
    const { term, page, limit, sort, categoryIds, ...rest } = query;

    const whereFilter = FilterService(term, rest, ENTITIES.ARTICLES, [], []);
    const orderByFilter = SortService(sort || 'createdAt', ENTITIES.ARTICLES);
    const paginatorFn = paginator(query);

    if (!paginatorFn) {
      throw new Error('Paginator function could not be initialized');
    }

    // Build where clause with category filtering
    const where = {
      ...whereFilter,
      ...(categoryIds && categoryIds.length > 0
        ? {
            categories: {
              some: {
                id: {
                  in: categoryIds,
                },
              },
            },
          }
        : {}),
    };

    return paginatorFn(
      this.prisma.client.article,
      {
        where,
        orderBy: orderByFilter,
        include: {
          categories: true,
        },
      },
      {
        page,
        limit,
      },
    );
  }

  async create(data: CreateArticleDto) {
    const { categoryIds, ...articleData } = data;
    // Validate categories exist if provided
    if (categoryIds && categoryIds.length > 0) {
      const categories = await this.prisma.client.category.findMany({
        where: {
          id: {
            in: categoryIds,
          },
        },
      });
      if (categories.length !== categoryIds?.length) {
        throw new NotFoundException('Some categories not found');
      }
    }

    return this.prisma.client.article.create({
      data: {
        ...articleData,
        categories: {
          connect: categoryIds?.map((id) => ({ id })),
        },
      },
      include: {
        categories: true,
      },
    });
  }

  async updateOne(id: number, data: UpdateArticleDto) {
    const article = await this.findOne(id);
    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    const { categoryIds, ...articleData } = data;

    // Validate categories exist if provided
    if (categoryIds && categoryIds.length > 0) {
      const categories = await this.prisma.client.category.findMany({
        where: {
          id: {
            in: categoryIds,
          },
        },
      });
      if (categories.length !== categoryIds.length) {
        throw new NotFoundException('Some categories not found');
      }
    }

    return this.prisma.client.article.update({
      where: { id },
      data: {
        ...articleData,
        ...(categoryIds !== undefined
          ? {
              categories: {
                set: categoryIds.map((categoryId) => ({ id: categoryId })),
              },
            }
          : {}),
      },
      include: {
        categories: true,
      },
    });
  }

  async findOne(id: number) {
    return this.prisma.client.article.findUnique({
      where: { id },
      include: {
        comments: {
          orderBy: {
            createdAt: 'desc',
          },
        },
        categories: true,
      },
    });
  }

  async deleteOne(id: number) {
    const article = await this.findOne(id);
    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    return this.prisma.client.article.delete({ where: { id } });
  }

  async deleteMany(ids: number[]) {
    return this.prisma.client.article.deleteMany({
      where: {
        id: { in: ids },
      },
    });
  }

  async bulkAssignCategories(bulkAssignCategoriesDto: BulkAssignCategoriesDto) {
    const { articleIds, categoryId } = bulkAssignCategoriesDto;
    const foundCount = await this.prisma.client.article.count({
      where: { id: { in: articleIds } },
    });
    if (foundCount !== articleIds.length) {
      throw new NotFoundException('Some articles not found');
    }
    const category = await this.prisma.client.category.findUnique({
      where: { id: categoryId },
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const linkedCount = await this.prisma.client.$executeRaw`
      INSERT INTO "_ArticleCategory" ("A", "B")
      SELECT id, ${categoryId}
      FROM "Article"
      WHERE id = ANY(${articleIds}::int[])
      ON CONFLICT DO NOTHING;
    `;

    return {
      message: 'Categories assigned to articles successfully',
      linkedCount,
      category,
    };
  }
}
