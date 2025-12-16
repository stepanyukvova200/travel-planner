const palette = [
  '#6366F1',
  '#14B8A6',
  '#F97316',
  '#F43F5E',
  '#0EA5E9',
  '#22C55E',
  '#A855F7',
  '#EAB308',
]

let cursor = 0

export const nextColor = () => {
  const value = palette[cursor % palette.length]
  cursor += 1
  return value
}

