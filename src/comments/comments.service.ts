import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { FilterAndPaginationCommentDto } from './dto/list-comment.dto';
import { ArticlesService } from 'src/articles/articles.service';
import { PrismaService } from '../prisma/prisma.service';
import { FilterService } from 'src/prisma/filter.provider';
import { ENTITIES } from 'src/prisma/models.constant';
import { SortService } from 'src/prisma/sort.provider';
import { paginator } from 'src/prisma/pagination.provider';

@Injectable()
export class CommentsService {
  constructor(
    private prisma: PrismaService,
    private articlesService: ArticlesService,
  ) {}

  async create(data: CreateCommentDto) {
    const article = await this.articlesService.findOne(data.articleId);
    if (!article) {
      throw new NotFoundException(
        `Article with ID ${data.articleId} not found`,
      );
    }

    return this.prisma.client.comment.create({
      data,
    });
  }

  findAll(query: FilterAndPaginationCommentDto) {
    const { term, page, limit, sort, ...rest } = query;

    const whereFilter = FilterService(term, rest, ENTITIES.COMMENTS, [], []);
    const orderByFilter = SortService(sort || 'createdAt', ENTITIES.COMMENTS);
    const paginatorFn = paginator(query);

    if (!paginatorFn) {
      throw new Error('Paginator function could not be initialized');
    }

    return paginatorFn(
      this.prisma.client.comment,
      {
        where: { ...whereFilter },
        orderBy: orderByFilter,
        // include: {
        //   _count: {
        //     select: {
        //       coments: true,
        //     },
        //   },
        // },
      },
      {
        page,
        limit,
      },
    );
  }

  findOne(id: number) {
    return this.prisma.client.comment.findUnique({ where: { id } });
  }

  async update(id: number, data: UpdateCommentDto) {
    const comment = await this.findOne(id);
    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    if (data.articleId) {
      const article = await this.articlesService.findOne(data.articleId);
      if (!article) {
        throw new NotFoundException(
          `Article with ID ${data.articleId} not found`,
        );
      }
    }
    return this.prisma.client.comment.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    const comment = await this.findOne(id);
    if (!comment) {
      throw new NotFoundException(`Comment with ID ${id} not found`);
    }

    return this.prisma.client.comment.delete({ where: { id } });
  }
}
