import { Field, InputType, registerEnumType } from '@nestjs/graphql';
import { z } from 'zod';

export enum SortDirection {
  ASC = 'ASC',
  DESC = 'DESC',
}

export enum PropertySortField {
  CREATED_AT = 'CREATED_AT',
}

registerEnumType(SortDirection, { name: 'SortDirection' });
registerEnumType(PropertySortField, { name: 'PropertySortField' });

export const propertySortSchema = z
  .object({
    field: z.nativeEnum(PropertySortField).default(PropertySortField.CREATED_AT),
    direction: z.nativeEnum(SortDirection).default(SortDirection.DESC),
  })
  .default({ field: PropertySortField.CREATED_AT, direction: SortDirection.DESC });

export type PropertySortDto = z.infer<typeof propertySortSchema>;

@InputType()
export class PropertySortInput {
  @Field(() => PropertySortField, { defaultValue: PropertySortField.CREATED_AT })
  field!: PropertySortField;

  @Field(() => SortDirection, { defaultValue: SortDirection.DESC })
  direction!: SortDirection;
}
