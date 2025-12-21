import { Prisma } from '@prisma/client';
import { isDateString, isMongoId } from 'class-validator';
const modelFieldsCache: Record<string, Prisma.DMMF.Field[]> = {};
const enumFieldsCache: Record<string, string[]> = {};

const getModelFields = (modelName: string) => {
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

const getEnumFields = (name: string) => {
  if (!enumFieldsCache[name]) {
    const enumField = Prisma.dmmf.datamodel.enums.find(
      (enumField) => enumField.name === name,
    );
    enumFieldsCache[name] = enumField
      ? enumField.values.map((value) => value.name)
      : [];
  }
  return enumFieldsCache[name];
};

const prepareFieldForTerm = (
  relationFields: string[],
  key: Prisma.DMMF.Field,
  term: any,
  orArray: any[],
  excludeFields: any[] = [],
  isSenstiveModeOn?: boolean,
) => {
  if (relationFields.includes(key.name)) {
    isMongoId(term) && orArray.push({ [key.name]: term });
  } else {
    if (
      key.kind === 'enum' &&
      getEnumFields(key.type).includes(term) &&
      !excludeFields?.includes(key.name)
    ) {
      orArray.push({ [key.name]: term });
    } else if (key.kind === 'scalar') {
      if (key.name === 'id' && !excludeFields?.includes(key.name)) {
        isMongoId(term) && orArray.push({ [key.name]: term });
      } else if (
        key.type === 'DateTime' &&
        isDateString(term) &&
        !excludeFields?.includes(key.name)
      ) {
        orArray.push({ [key.name]: new Date(term) });
      } else if (key.type === 'String' && !excludeFields?.includes(key.name)) {
        if (key.isList) {
          orArray.push({ [key.name]: { has: term } });
        } else {
          orArray.push({
            [key.name]: !isSenstiveModeOn
              ? { contains: term, mode: 'insensitive' }
              : term,
          });
        }
      } else if (
        key.type === 'Boolean' &&
        ['true', 'false', true, false].includes(term) &&
        !excludeFields?.includes(key.name)
      ) {
        let booleanValue: boolean;
        if (typeof term === 'boolean') {
          booleanValue = term;
        } else if (typeof term === 'string') {
          booleanValue = term === 'true';
        } else {
          booleanValue = Boolean(term);
        }
        orArray.push({ [key.name]: booleanValue });
      }
    } else if (key.kind === 'object') {
      if (key.type === 'LanguageObject') {
        // Search across all language fields in LanguageObject
        const searchCondition = !isSenstiveModeOn
          ? { contains: term, mode: 'insensitive' }
          : { equals: term };
        const languageSearchConditions = [
          { [key.name]: { is: { en: searchCondition } } },
          { [key.name]: { is: { ar: searchCondition } } },
          { [key.name]: { is: { fr: searchCondition } } },
          { [key.name]: { is: { es: searchCondition } } },
        ];
        orArray.push(...languageSearchConditions);
      } else if (key.type === 'Json') {
        orArray.push({ [key.name]: { has: term } });
      }
    }
  }
};

const prepareField = (
  relationFields: string[],
  key: Prisma.DMMF.Field,
  terms: any[],
  orArray: any[],
) => {
  const fieldConditions: any[] = [];
  if (relationFields.includes(key.name)) {
    terms.forEach((term) => {
      isMongoId(term) && fieldConditions.push(term);
    });
    fieldConditions.length > 0 &&
      orArray.push({ [key.name]: { in: fieldConditions } });
  } else {
    if (key.kind === 'enum') {
      terms.forEach((term) => {
        getEnumFields(key.type).includes(term) && fieldConditions.push(term);
      });
      fieldConditions.length > 0 &&
        orArray.push({ [key.name]: { in: fieldConditions } });
    } else if (key.kind === 'scalar') {
      terms.forEach((term) => {
        if (key.name === 'id') {
          isMongoId(term) && fieldConditions.push(term);
        } else if (key.type === 'DateTime' && isDateString(term)) {
          fieldConditions.push(new Date(term));
        } else if (key.type === 'String') {
          fieldConditions.push(term);
        }
      });
      fieldConditions.length > 0 &&
        orArray.push({ [key.name]: { in: fieldConditions } });
    }
  }
};

export const FilterService = (
  term: any,
  properties: Record<string, any[] | any>,
  modelName: string,
  relationFields: string[],
  excludeFields?: string[],
  isSenstiveModeOn?: boolean,
) => {
  const fields = getModelFields(modelName);
  const fieldArray = [];
  const orArray = [];
  term = term?.toLowerCase();
  if (properties) {
    Object.keys(properties).forEach((key) => {
      const field = fields.find(
        (field) => field.name === key && !excludeFields?.includes(key),
      );
      if (field) {
        Array.isArray(properties[key])
          ? prepareField(relationFields, field, properties[key], fieldArray)
          : prepareFieldForTerm(
              relationFields,
              field,
              properties[key],
              fieldArray,
              excludeFields,
              isSenstiveModeOn,
            );
      }
    });
  }
  const where = {
    AND: {
      ...Object.assign({}, ...fieldArray),
      OR: fields.reduce((orArray, key) => {
        if (term) {
          prepareFieldForTerm(
            relationFields,
            key,
            term,
            orArray,
            excludeFields,
            isSenstiveModeOn,
          );
        }
        return orArray;
      }, orArray),
    },
  };
  return where?.AND ? where : {};
};
