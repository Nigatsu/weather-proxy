import { Field, InputType } from '@nestjs/graphql';
import { z } from 'zod';

export const propertyFilterSchema = z
  .object({
    city: z.string().trim().min(1).optional(),
    state: z.string().trim().min(1).optional(),
    zipCode: z.string().trim().min(1).optional(),
  })
  .default({});

export type PropertyFilterDto = z.infer<typeof propertyFilterSchema>;

@InputType()
export class PropertyFilterInput {
  @Field({ nullable: true })
  city?: string;

  @Field({ nullable: true })
  state?: string;

  @Field({ nullable: true })
  zipCode?: string;
}
