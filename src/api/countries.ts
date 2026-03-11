import type { Country } from "../types/country";
const BASE_URL = "https://restcountries.com/v3.1";

export async function getCountryByName(name: string): Promise<Country> {
  const response = await fetch(`${BASE_URL}/name/${encodeURIComponent(name)}`);
  if (!response.ok) throw new Error(`Country Request failed ${response.status}`);
  const data = await response.json();

  return data[0];
}

export async function getCountry(name: string): Promise<Country> {
  return getCountryByName(name);
}