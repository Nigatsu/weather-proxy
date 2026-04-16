import { Field, InputType } from '@nestjs/graphql';
import { z } from 'zod';

export const createPropertySchema = z.object({
  city: z.string().trim().min(1).max(120),
  street: z.string().trim().min(1).max(200),
  state: z
    .string()
    .trim()
    .length(2, 'state must be 2-letter US abbreviation')
    .transform((v) => v.toUpperCase())
    .pipe(z.string().regex(/^[A-Z]{2}$/)),
  zipCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, 'zipCode must be 5 digits'),
});

export type CreatePropertyDto = z.infer<typeof createPropertySchema>;

@InputType()
export class CreatePropertyInput {
  @Field()
  city!: string;

  @Field()
  street!: string;

  @Field()
  state!: string;

  @Field()
  zipCode!: string;
}
