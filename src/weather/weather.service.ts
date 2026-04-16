import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ContextLogger } from '@common/context-logger';
import { firstValueFrom } from 'rxjs';
import { env } from '@config/env';
import { WeatherLookup, WeatherstackResponse } from '@weather/weather.types';

@Injectable()
export class WeatherService {
  private readonly logger = new ContextLogger(WeatherService.name);

  constructor(private readonly http: HttpService) {}

  /**
   * Fetch current weather for free-form address query.
   * Per product decision: on any failure, resolve with nulls so the property
   * mutation still persists (degraded mode).
   */
  async fetchCurrent(query: string): Promise<WeatherLookup> {
    try {
      const { data } = await firstValueFrom(
        this.http.get<WeatherstackResponse>(`${env.WEATHERSTACK_BASE_URL}/current`, {
          params: { access_key: env.WEATHERSTACK_API_KEY, query },
          timeout: env.WEATHERSTACK_TIMEOUT_MS,
        }),
      );

      if (data?.error) {
        this.logger.warn(`Weatherstack error ${data.error.code}: ${data.error.info}`);
        return { current: null, lat: null, long: null };
      }

      const lat = data?.location?.lat != null ? Number(data.location.lat) : null;
      const long = data?.location?.lon != null ? Number(data.location.lon) : null;

      this.logger.log(`Weather fetched — query: "${query}", lat: ${lat}, long: ${long}`);
      return {
        current: data?.current ?? null,
        lat: Number.isFinite(lat) ? lat : null,
        long: Number.isFinite(long) ? long : null,
      };
    } catch (err) {
      this.logger.warn(`Weatherstack fetch failed: ${(err as Error).message}`);
      return { current: null, lat: null, long: null };
    }
  }
}
