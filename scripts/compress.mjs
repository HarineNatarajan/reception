import sharp from 'sharp'
import { readdir, readFile, writeFile } from 'node:fs/promises'

const dir = 'public/assets'
for (const file of await readdir(dir)) {
  const path = `${dir}/${file}`
  const input = await readFile(path)
  let out
  if (file.endsWith('.jpg'))
    out = await sharp(input).resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer()
  else if (file.endsWith('.png'))
    out = await sharp(input).resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true }).png({ palette: true, quality: 90 }).toBuffer()
  else continue
  if (out.length < input.length) await writeFile(path, out)
  console.log(file, Math.round(Math.min(out.length, input.length) / 1024), 'KB')
}