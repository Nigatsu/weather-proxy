export interface WeatherstackLocation {
  lat: string | number;
  lon: string | number;
  name?: string;
  region?: string;
  country?: string;
}

export interface WeatherstackCurrent {
  temperature?: number;
  weather_descriptions?: string[];
  wind_speed?: number;
  humidity?: number;
  observation_time?: string;
  [key: string]: unknown;
}

export interface WeatherstackResponse {
  success?: boolean;
  error?: { code: number; type: string; info: string };
  location?: WeatherstackLocation;
  current?: WeatherstackCurrent;
}

export interface WeatherLookup {
  current: WeatherstackCurrent | null;
  lat: number | null;
  long: number | null;
}
