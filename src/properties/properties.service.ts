import { Injectable, NotFoundException } from '@nestjs/common';
import { ContextLogger } from '@common/context-logger';
import type { Property as PropertyRow } from '@prisma/client';

import { WeatherService } from '@weather/weather.service';
import { CreatePropertyDto } from '@properties/dto/create-property.schema';
import { PropertyFilterDto } from '@properties/dto/property-filter.schema';
import { PropertySortDto } from '@properties/dto/property-sort.schema';
import { Property } from '@properties/entities/property.entity';
import { PropertiesRepository } from '@properties/properties.repository';

@Injectable()
export class PropertiesService {
  private readonly logger = new ContextLogger(PropertiesService.name);

  constructor(
    private readonly repo: PropertiesRepository,
    private readonly weather: WeatherService,
  ) {}

  async create(input: CreatePropertyDto): Promise<Property> {
    const query = this.buildWeatherQuery(input);
    this.logger.log(`Fetching weather for: ${query}`);
    const weather = await this.weather.fetchCurrent(query);

    if (weather.current) {
      this.logger.log(`Weather data received — lat: ${weather.lat}, long: ${weather.long}`);
    } else {
      this.logger.warn(`No weather data returned for: ${query}`);
    }

    const row = await this.repo.create({
      city: input.city,
      street: input.street,
      state: input.state,
      zipCode: input.zipCode,
      lat: weather.lat,
      long: weather.long,
      weatherData: weather.current ? JSON.stringify(weather.current) : null,
    });

    return this.toEntity(row);
  }

  async findAll(filter: PropertyFilterDto, sort: PropertySortDto): Promise<Property[]> {
    const rows = await this.repo.findMany(filter, sort);
    return rows.map((r) => this.toEntity(r));
  }

  async findOne(id: string): Promise<Property> {
    const row = await this.repo.findById(id);
    if (!row) throw new NotFoundException(`Property ${id} not found`);
    return this.toEntity(row);
  }

  async remove(id: string): Promise<Property> {
    const row = await this.repo.delete(id);
    if (!row) throw new NotFoundException(`Property ${id} not found`);
    return this.toEntity(row);
  }

  private buildWeatherQuery(input: CreatePropertyDto): string {
    return `${input.street}, ${input.city}, ${input.state} ${input.zipCode}`;
  }

  private toEntity(row: PropertyRow): Property {
    return {
      id: row.id,
      city: row.city,
      street: row.street,
      state: row.state,
      zipCode: row.zipCode,
      lat: row.lat,
      long: row.long,
      weatherData: row.weatherData ? this.safeParse(row.weatherData) : null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  private safeParse(raw: string): Record<string, unknown> | null {
    try {
      return JSON.parse(raw);
    } catch {
      this.logger.warn('Corrupted weatherData JSON in DB');
      return null;
    }
  }
}
