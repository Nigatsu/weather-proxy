import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WeatherService } from '@weather/weather.service';
import { PropertySortField, SortDirection } from '@properties/dto/property-sort.schema';
import { PropertiesRepository } from '@properties/properties.repository';
import { PropertiesService } from '@properties/properties.service';

const baseRow = {
  id: 'p1',
  city: 'Fountain Hills',
  street: '15528 E Golden Eagle Blvd',
  state: 'AZ',
  zipCode: '85268',
  lat: 33.609,
  long: -111.729,
  weatherData: JSON.stringify({ temperature: 20 }),
  createdAt: new Date('2025-01-01T00:00:00Z'),
  updatedAt: new Date('2025-01-01T00:00:00Z'),
};

type MockRepo = {
  [K in keyof PropertiesRepository]: ReturnType<typeof vi.fn>;
};
type MockWeather = {
  [K in keyof WeatherService]: ReturnType<typeof vi.fn>;
};

function makeService() {
  const repo: MockRepo = {
    create: vi.fn(),
    findById: vi.fn(),
    findMany: vi.fn(),
    delete: vi.fn(),
  };
  const weather: MockWeather = {
    fetchCurrent: vi.fn(),
  };
  const service = new PropertiesService(
    repo as unknown as PropertiesRepository,
    weather as unknown as WeatherService,
  );
  return { service, repo, weather };
}

describe('PropertiesService', () => {
  let ctx: ReturnType<typeof makeService>;
  beforeEach(() => {
    ctx = makeService();
  });

  describe('create', () => {
    it('persists property with weather data when fetch succeeds', async () => {
      ctx.weather.fetchCurrent.mockResolvedValue({
        current: { temperature: 20 },
        lat: 33.609,
        long: -111.729,
      });
      ctx.repo.create.mockResolvedValue(baseRow);

      const result = await ctx.service.create({
        city: 'Fountain Hills',
        street: '15528 E Golden Eagle Blvd',
        state: 'AZ',
        zipCode: '85268',
      });

      expect(ctx.weather.fetchCurrent).toHaveBeenCalledWith(
        '15528 E Golden Eagle Blvd, Fountain Hills, AZ 85268',
      );
      expect(ctx.repo.create).toHaveBeenCalledWith({
        city: 'Fountain Hills',
        street: '15528 E Golden Eagle Blvd',
        state: 'AZ',
        zipCode: '85268',
        lat: 33.609,
        long: -111.729,
        weatherData: JSON.stringify({ temperature: 20 }),
      });
      expect(result.weatherData).toEqual({ temperature: 20 });
      expect(result.lat).toBe(33.609);
    });

    it('persists with nulls when weather fetch fails', async () => {
      ctx.weather.fetchCurrent.mockResolvedValue({ current: null, lat: null, long: null });
      ctx.repo.create.mockResolvedValue({ ...baseRow, lat: null, long: null, weatherData: null });

      const result = await ctx.service.create({
        city: 'X',
        street: 'Y',
        state: 'CA',
        zipCode: '90001',
      });

      expect(ctx.repo.create).toHaveBeenCalledWith(
        expect.objectContaining({ lat: null, long: null, weatherData: null }),
      );
      expect(result.weatherData).toBeNull();
    });
  });

  describe('findAll', () => {
    it('delegates filter and sort to repo and maps rows', async () => {
      ctx.repo.findMany.mockResolvedValue([baseRow]);
      const filter = { city: 'Fount' };
      const sort = { field: PropertySortField.CREATED_AT, direction: SortDirection.DESC };

      const result = await ctx.service.findAll(filter, sort);

      expect(ctx.repo.findMany).toHaveBeenCalledWith(filter, sort);
      expect(result).toHaveLength(1);
      expect(result[0].weatherData).toEqual({ temperature: 20 });
    });
  });

  describe('findOne', () => {
    it('returns property when found', async () => {
      ctx.repo.findById.mockResolvedValue(baseRow);
      const result = await ctx.service.findOne('p1');
      expect(result.id).toBe('p1');
    });

    it('throws NotFound when missing', async () => {
      ctx.repo.findById.mockResolvedValue(null);
      await expect(ctx.service.findOne('missing')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove', () => {
    it('returns deleted row', async () => {
      ctx.repo.delete.mockResolvedValue(baseRow);
      const result = await ctx.service.remove('p1');
      expect(result.id).toBe('p1');
    });

    it('throws NotFound when row missing', async () => {
      ctx.repo.delete.mockResolvedValue(null);
      await expect(ctx.service.remove('missing')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  it('handles corrupted weatherData JSON gracefully', async () => {
    ctx.repo.findById.mockResolvedValue({ ...baseRow, weatherData: '{not-json' });
    const result = await ctx.service.findOne('p1');
    expect(result.weatherData).toBeNull();
  });
});
