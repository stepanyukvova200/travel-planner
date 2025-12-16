import { nanoid } from 'nanoid'

export const createId = (prefix?: string) =>
  prefix ? `${prefix}_${nanoid(8)}` : nanoid(10)

