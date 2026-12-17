import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

// Source basenames survive Vite hashing. Supply intrinsic sizes to both builds.
export async function dimensions() {
  const result = {}
  for (const file of fs.readdirSync('src/assets', { recursive: true })) {
    if (!/\.(webp|png)$/.test(file)) continue
    const { width, height } = await sharp(path.join('src/assets', file)).metadata()
    const name = path.basename(file)
    if (result[name]) throw new Error('Duplicate image basename: ' + name)
    result[name] = [width, height]
  }
  return result
}

export async function variants(dist) {
  const folder = path.join(dist, 'assets')
  const files = fs.readdirSync(folder).filter(f => /\.(webp|png)$/.test(f))
  // Limit concurrent decodes on build machines.
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (files.length) {
      const file = path.join(folder, files.pop())
      const image = sharp(file)
      const { width } = await image.metadata()
      for (const w of file.endsWith('.png') ? [96,192] : [480,800,1200]) {
        if (w < width) await image.clone().resize(w).webp({ quality: 76 }).toFile(file + '.' + w + '.webp')
      }
    }
  }))
}