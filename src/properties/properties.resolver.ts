import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ContextLogger } from '@common/context-logger';
import { ZodValidationPipe } from '@common/zod-validation.pipe';
import {
  CreatePropertyInput,
  createPropertySchema,
} from '@properties/dto/create-property.schema';
import {
  PropertyFilterInput,
  propertyFilterSchema,
} from '@properties/dto/property-filter.schema';
import {
  PropertySortInput,
  propertySortSchema,
} from '@properties/dto/property-sort.schema';
import { Property } from '@properties/entities/property.entity';
import { PropertiesService } from '@properties/properties.service';

@Resolver(() => Property)
export class PropertiesResolver {
  private readonly logger = new ContextLogger(PropertiesResolver.name);

  constructor(private readonly service: PropertiesService) {}

  @Query(() => [Property], { name: 'properties' })
  async findAll(
    @Args('filter', { nullable: true }, new ZodValidationPipe(propertyFilterSchema))
    filter: PropertyFilterInput = {},
    @Args('sort', { nullable: true }, new ZodValidationPipe(propertySortSchema))
    sort: PropertySortInput = { field: undefined as never, direction: undefined as never },
  ): Promise<Property[]> {
    this.logger.log(`Query properties — filter: ${JSON.stringify(filter)}, sort: ${JSON.stringify(sort)}`);
    const result = await this.service.findAll(filter, sort);
    this.logger.log(`Query properties — returned ${result.length} result(s)`);
    return result;
  }

  @Query(() => Property, { name: 'property' })
  async findOne(@Args('id', { type: () => ID }) id: string): Promise<Property> {
    this.logger.log(`Query property — id: ${id}`);
    const result = await this.service.findOne(id);
    this.logger.log(`Query property — found id: ${id}`);
    return result;
  }

  @Mutation(() => Property)
  async createProperty(
    @Args('input', new ZodValidationPipe(createPropertySchema))
    input: CreatePropertyInput,
  ): Promise<Property> {
    this.logger.log(`Mutation createProperty — input: ${JSON.stringify(input)}`);
    const result = await this.service.create(input);
    this.logger.log(`Mutation createProperty — created id: ${result.id}`);
    return result;
  }

  @Mutation(() => Property)
  async deleteProperty(@Args('id', { type: () => ID }) id: string): Promise<Property> {
    this.logger.log(`Mutation deleteProperty — id: ${id}`);
    const result = await this.service.remove(id);
    this.logger.log(`Mutation deleteProperty — deleted id: ${id}`);
    return result;
  }
}
