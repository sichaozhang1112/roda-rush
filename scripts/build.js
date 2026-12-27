import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'

const read = path => readFileSync(path, 'utf8')
const controls = read('src/controls.html')
const result = await build({
  entryPoints: ['src/game.js'], bundle: true, minify: true, write: false, format: 'iife',
  define: { MOTION_CLIPS: read('assets/motion/moves.json') }
})
const data = (file, type) => 'data:' + type + ';base64,' + readFileSync(file).toString('base64')
const assets = {
  version: JSON.parse(read('package.json')).version,
  commands: controls.match(/<article>.*?<\/article>/s)[0],
  css: read('src/style.css'), logo: read('assets/images/logo.svg'), script: result.outputFiles[0].text.replaceAll('</script', '<\\/script'),
  title: data('assets/images/faceoff.webp', 'image/webp'), stage: data('assets/images/bahia.webp', 'image/webp'),
  font: data('node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2', 'font/woff2'),
  licenses: read('node_modules/three/LICENSE') + '\n' + read('node_modules/@fontsource/anton/LICENSE'),
  mare: data('assets/audio/mare.mp3', 'audio/mpeg'),
  volta: data('assets/audio/volta.mp3', 'audio/mpeg')
}
const page = read('src/index.html').replace('{{css}}', () => assets.css)
  .replace(/{{(\w+)}}/g, (_, key) => assets[key])
mkdirSync('docs', { recursive: true })
writeFileSync('docs/index.html', page)
writeFileSync('docs/controls.html', controls)
writeFileSync('docs/.nojekyll', '')
writeFileSync('../roda-rush.html', page)
