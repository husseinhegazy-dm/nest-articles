import { Prisma } from '@prisma/client';

const modelFieldsCache: Record<string, Prisma.DMMF.Field[]> = {};

export const getModelFields = (modelName: string) => {
  if (!modelFieldsCache[modelName]) {
    const model = Prisma.dmmf.datamodel.models.find(
      (model) => model.name === modelName,
    );
    modelFieldsCache[modelName] = model
      ? [...model.fields]
      : ([] as Prisma.DMMF.Field[]);
  }
  return modelFieldsCache[modelName] as readonly Prisma.DMMF.Field[];
};

export const SortService = (sortBy: string, modelName: string) => {
  const modelFields = getModelFields(modelName) as Prisma.DMMF.Field[];
  const sortArray = {};
  if (sortBy) {
    const sortFields = sortBy.split(',');
    sortFields.forEach((sortField) => {
      // check if sortBy contains '-' to determine order
      const order = sortBy.includes('-') ? 'desc' : 'asc';
      const field = sortField.replace('-', '');
      const key = modelFields.find((key) => key.name === field);
      if (key) {
        sortArray[key.name] = order;
      }
    });
  }
  return { ...sortArray };
};
