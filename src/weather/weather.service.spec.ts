import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { WeatherService } from '@weather/weather.service';

function makeService(get: ReturnType<typeof vi.fn>) {
  const http = { get } as unknown as HttpService;
  return new WeatherService(http);
}

describe('WeatherService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('returns current + coords on success', async () => {
    const get = vi.fn().mockReturnValue(
      of({
        data: {
          location: { lat: '33.609', lon: '-111.729' },
          current: { temperature: 22 },
        },
      }),
    );
    const svc = makeService(get);

    const res = await svc.fetchCurrent('85268');

    expect(res.lat).toBe(33.609);
    expect(res.long).toBe(-111.729);
    expect(res.current).toEqual({ temperature: 22 });
  });

  it('returns nulls when API returns error payload', async () => {
    const get = vi.fn().mockReturnValue(
      of({
        data: {
          error: { code: 101, type: 'invalid_access_key', info: 'bad key' },
        },
      }),
    );
    const svc = makeService(get);

    const res = await svc.fetchCurrent('85268');

    expect(res).toEqual({ current: null, lat: null, long: null });
  });

  it('returns nulls when HTTP throws', async () => {
    const get = vi.fn().mockReturnValue(throwError(() => new Error('network down')));
    const svc = makeService(get);

    const res = await svc.fetchCurrent('85268');

    expect(res).toEqual({ current: null, lat: null, long: null });
  });
});
