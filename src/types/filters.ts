// src/types/filters.ts

export type FilterType = 'text' | 'select' | 'range' | 'boolean'

export type SelectOption = {
  label: string
  value: string
}

export type FilterConfig<T extends object> = {
  [K in keyof T]?: {
    type: FilterType
    label: string
    placeholder?: string

    // select
    options?: SelectOption[]

    // range
    min?: number
    max?: number
  }
}

export type FilterValues<T extends object> = Partial<T>