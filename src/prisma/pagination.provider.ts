import * as _ from 'lodash';
import { getModelFields } from './sort.provider';
import * as moment from 'moment';
export interface PaginatedResult<T> {
  docs: T[];
  items: {
    begin: number;
    end: number;
    limit: number;
    total: number;
  };
  pages: {
    total: number;
    lastPage: number;
    current: number;
    hasPrev: boolean;
    hasNext: boolean;
    prev: number;
    next: number;
  };
}

export type PaginateOptions = {
  page?: number | string;
  limit?: number | string;
  select?: string;
  count?: string | boolean;
  embed?: string;
  startDate?: string;
  endDate?: string;
} & { [key: string]: any };

export type PaginateFunction = <T, K>(
  model: any,
  args?: K,
  options?: PaginateOptions,
) => Promise<PaginatedResult<T>>;

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
export const DEFAULT_OPTIONS = { page: DEFAULT_PAGE, limit: DEFAULT_LIMIT };

const selectQuery = (select: string | null = null, modelKeys: any[]) => {
  const selectFilter = {};

  select?.split(',').forEach((key) => {
    if (
      key.includes('.') &&
      modelKeys.some(
        (modelKey) =>
          modelKey.name === key.split('.')[0] && modelKey.relationName,
      )
    ) {
      const nestedKey = key.replace(/\./g, '.select.');
      _.set(selectFilter, nestedKey.trim(), true);
    } else if (modelKeys.some((modelKey) => modelKey.name === key)) {
      _.set(selectFilter, key.trim(), true);
    }
  });

  return selectFilter;
};

const embedQuery = (embed: string | null = null, modelKeys: any[]) => {
  const embedFilter = {};
  embed?.split(',').forEach((key) => {
    if (
      modelKeys.some(
        (modelKey) => modelKey.name === key && modelKey.relationName,
      )
    ) {
      _.set(embedFilter, key.trim(), true);
    }
  });

  return embedFilter;
};

export const paginator = (
  defaultOptions: PaginateOptions | undefined = DEFAULT_OPTIONS,
): PaginateFunction | undefined => {
  try {
    return async (model, args: any = { where: undefined }, options) => {
      const modelKeys = getModelFields(model.name);
      const page =
        Number(defaultOptions?.page || options?.page) || DEFAULT_PAGE;
      const limit =
        Number(defaultOptions?.limit || options?.limit) || DEFAULT_LIMIT;

      const skip = page > 0 ? limit * (page - 1) : 0;

      let query = {
        ...args,
        take: limit,
        skip,
      };
      if (defaultOptions?.count === true || defaultOptions?.count === 'true') {
        return await model.count({ where: query.where });
      }
      if (defaultOptions?.embed) {
        const embed = embedQuery(defaultOptions.embed, [...modelKeys]);
        if (Object.keys(embed).length !== 0) {
          query = {
            ...query,
            include: {
              ...query.include,
              ...embed,
            },
          };
        }
      }
      if (defaultOptions?.select) {
        if (query.include) delete query.include;
        const select = selectQuery(defaultOptions.select, [...modelKeys]);
        if (Object.keys(select).length !== 0) query.select = select;
      }

      if (
        defaultOptions?.startDate &&
        defaultOptions?.endDate &&
        moment(defaultOptions?.startDate).isValid() &&
        moment(defaultOptions?.endDate).isValid()
      ) {
        query = {
          ...query,
          where: {
            ...query.where,
            createdAt: {
              gte: moment
                .utc(defaultOptions?.startDate)
                .startOf('day')
                .toDate(),
              lte: moment.utc(defaultOptions?.endDate).endOf('day').toDate(),
            },
          },
        };
      }

      const [total, data] = await Promise.all([
        model.count({ where: query.where }),
        model.findMany(query),
      ]);

      const lastPage = Math.ceil(total / limit);

      return {
        data,
        items: {
          limit,
          begin: skip + 1,
          end: skip + data.length,
          total,
        },
        pages: {
          total: Math.ceil(total / limit),
          lastPage,
          current: page,
          prev: page > 1 ? page - 1 : 0,
          next: page < lastPage ? page + 1 : 0,
          hasPrev: page > 1,
          hasNext: page < lastPage,
        },
      };
    };
  } catch (err) {
    console.error(err);
  }
};
