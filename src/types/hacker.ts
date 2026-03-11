export type HNItemType =
  | 'story'
  | 'comment'
  | 'ask'
  | 'show'
  | 'job'
  | 'poll'
 
export type HNItem = {
  id: number
  type: HNItemType
  by: string
  time: number
  score?: number
  title?: string
  url?: string
  text?: string
  kids?: number[]
  parent?: number
  descendants?: number
}