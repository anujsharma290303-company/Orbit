import type { CurrentWeather } from "../types/weather";

const BASE_URL = "https://api.open-meteo.com/v1/forecast";
const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";

export async function getCurrentWeather(latitude: number, longitude: number): Promise<CurrentWeather> {
  const response = await fetch(
    `${BASE_URL}?latitude=${latitude}&longitude=${longitude}&current_weather=true`,
  );
  if (!response.ok) throw new Error(`Weather Request failed ${response.status}`);
  const data = await response.json();
  return data.current_weather;
}

export type GeocodeResult = {
  latitude: number;
  longitude: number;
  country?: string;
};

export async function getLocationCoordinates(
  location: string,
): Promise<GeocodeResult | null> {
  const response = await fetch(
    `${GEOCODE_URL}?name=${encodeURIComponent(location)}&count=1&language=en&format=json`,
  );

  if (!response.ok) {
    throw new Error(`Weather Request failed ${response.status}`);
  }

  const data = (await response.json()) as {
    results?: Array<{
      latitude: number;
      longitude: number;
      country?: string;
    }>;
  };

  const firstResult = data.results?.[0];
  if (!firstResult) {
    return null;
  }

  return {
    latitude: firstResult.latitude,
    longitude: firstResult.longitude,
    country: firstResult.country,
  };
}

export async function getWeather(
  latitude: number,
  longitude: number,
): Promise<CurrentWeather> {
  return getCurrentWeather(latitude, longitude);
}