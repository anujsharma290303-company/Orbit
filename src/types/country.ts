export type CountryName = {
  common: string
  official: string
}
 
export type CountryFlags = {
  png: string
  svg: string
  alt?: string
}
 
export type Country = {
  name: CountryName
  capital: string[]
  population: number
  region: string
  flags: CountryFlags
  cca2: string
}