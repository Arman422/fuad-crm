export type Direction = 'rtl' | 'ltr'

export type DirRoot = { dir: string }

export function setDirection(direction: Direction, root: DirRoot = document.documentElement): void {
  root.dir = direction
}

export function getDirection(root: DirRoot = document.documentElement): Direction {
  if (root.dir === 'rtl' || root.dir === 'ltr') {
    return root.dir
  }
  throw new Error(`Unexpected document direction: ${JSON.stringify(root.dir)}`)
}
