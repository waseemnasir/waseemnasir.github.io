// On Windows, `next build` writes its prefetch files into folders
// (__next.work\$d$slug\__PAGE__.txt) while the browser asks for dotted names
// (__next.work.$d$slug.__PAGE__.txt). This renames them. On Linux and macOS the
// names are already right and nothing happens.
import { readdirSync, renameSync, rmSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : join(dir, e.name)))

let moved = 0
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue
    const at = join(dir, e.name)
    if (!e.name.startsWith('__next.')) {
      walk(at)
      continue
    }
    for (const f of files(at)) {
      renameSync(f, join(dir, relative(dir, f).split(sep).join('.')))
      moved++
    }
    rmSync(at, { recursive: true })
  }
}
walk('out')
if (moved) console.log(`Renamed ${moved} prefetch files`)
