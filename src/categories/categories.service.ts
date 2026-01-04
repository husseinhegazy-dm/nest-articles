import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { FilterAndPaginationCategoryDto } from './dto/list-category.dto';
import { paginator } from 'src/prisma/pagination.provider';
import { ENTITIES } from 'src/prisma/models.constant';
import { FilterService } from 'src/prisma/filter.provider';
import { SortService } from 'src/prisma/sort.provider';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  create(createCategoryDto: CreateCategoryDto) {
    return this.prisma.client.category.create({
      data: createCategoryDto,
    });
  }

  findAll(query: FilterAndPaginationCategoryDto) {
    const { term, page, limit, sort, ...rest } = query;

    const whereFilter = FilterService(term, rest, ENTITIES.CATEGORY, [], []);
    const orderByFilter = SortService(sort || 'createdAt', ENTITIES.CATEGORY);
    const paginatorFn = paginator(query);

    if (!paginatorFn) {
      throw new Error('Paginator function could not be initialized');
    }

    return paginatorFn(
      this.prisma.client.category,
      {
        where: { ...whereFilter },
        orderBy: orderByFilter,
        include: {
          _count: {
            select: {
              articles: true,
            },
          },
        },
      },
      {
        page,
        limit,
      },
    );
  }

  findOne(id: number) {
    return this.prisma.client.category.findUnique({
      where: { id },
      include: {
        articles: true,
      },
    });
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    const category = await this.findOne(id);
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return this.prisma.client.category.update({
      where: { id },
      data: updateCategoryDto,
    });
  }

  async remove(id: number) {
    const category = await this.findOne(id);
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return this.prisma.client.category.delete({
      where: { id },
    });
  }
}
