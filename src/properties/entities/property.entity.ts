import { Field, Float, ID, ObjectType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-scalars';
import { WeatherstackCurrent } from '@weather/weather.types';

@ObjectType()
export class Property {
  @Field(() => ID)
  id!: string;

  @Field()
  city!: string;

  @Field()
  street!: string;

  @Field()
  state!: string;

  @Field()
  zipCode!: string;

  @Field(() => Float, { nullable: true })
  lat!: number | null;

  @Field(() => Float, { nullable: true })
  long!: number | null;

  @Field(() => GraphQLJSONObject, { nullable: true })
  weatherData!: WeatherstackCurrent | null;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}
