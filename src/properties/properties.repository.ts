import { Injectable } from '@nestjs/common';
import { ContextLogger } from '@common/context-logger';
import { Prisma, Property as PropertyRow } from '@prisma/client';
import { PrismaService } from '@database/prisma.service';
import { PropertyFilterDto } from '@properties/dto/property-filter.schema';
import { PropertySortDto, PropertySortField, SortDirection } from '@properties/dto/property-sort.schema';

@Injectable()
export class PropertiesRepository {
  private readonly logger = new ContextLogger(PropertiesRepository.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.PropertyCreateInput): Promise<PropertyRow> {
    this.logger.log(`Creating property — street: ${data.street}, city: ${data.city}`);
    const row = await this.prisma.property.create({ data });
    this.logger.log(`Created property — id: ${row.id}`);
    return row;
  }

  async findById(id: string): Promise<PropertyRow | null> {
    this.logger.log(`Finding property — id: ${id}`);
    const row = await this.prisma.property.findUnique({ where: { id } });
    this.logger.log(row ? `Found property — id: ${id}` : `Property not found — id: ${id}`);
    return row;
  }

  async findMany(filter: PropertyFilterDto, sort: PropertySortDto): Promise<PropertyRow[]> {
    this.logger.log(`Finding properties — filter: ${JSON.stringify(filter)}`);
    const where: Prisma.PropertyWhereInput = {};
    if (filter.city) where.city = { contains: filter.city };
    if (filter.state) where.state = { contains: filter.state };
    if (filter.zipCode) where.zipCode = { contains: filter.zipCode };

    const orderBy: Prisma.PropertyOrderByWithRelationInput = {};
    if (sort.field === PropertySortField.CREATED_AT) {
      orderBy.createdAt = sort.direction === SortDirection.ASC ? 'asc' : 'desc';
    }

    const rows = await this.prisma.property.findMany({ where, orderBy });
    this.logger.log(`Found ${rows.length} property(s)`);
    return rows;
  }

  async delete(id: string): Promise<PropertyRow | null> {
    this.logger.log(`Deleting property — id: ${id}`);
    try {
      const row = await this.prisma.property.delete({ where: { id } });
      this.logger.log(`Deleted property — id: ${id}`);
      return row;
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        this.logger.warn(`Delete failed — property not found — id: ${id}`);
        return null;
      }
      this.logger.error(`Delete failed — id: ${id}, error: ${(err as Error).message}`);
      throw err;
    }
  }
}
