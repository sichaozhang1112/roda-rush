import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'
import { renderGuide } from './guide.js'
import { roster } from '../src/roster.js'
import { translate } from '../src/i18n.js'

const read = path => readFileSync(path, 'utf8')
const template = path => read(path).replace('{{languages}}',read('src/languages.html'))
  .replace(/data-text="([^"]+)">/g, (tag,key) => tag+translate(key))
const guideCss = read('src/guide.css')
const guide = await build({ entryPoints:['src/guide.js'], bundle:true, minify:true, write:false })
const controls = template('src/controls.html').replace('{{commands}}', renderGuide()).replace('{{guideCss}}', guideCss)
  .replaceAll('{{players}}', roster.map(p=>`<option>${p.name}</option>`).join(''))
  .replace('{{guideScript}}', () => guide.outputFiles[0].text)
const result = await build({
  entryPoints: ['src/game.js'], bundle: true, minify: true, write: false, format: 'iife',
  define: { MOTION_CLIPS: read('assets/motion/moves.json') }
})
const data = (file, type) => 'data:' + type + ';base64,' + readFileSync(file).toString('base64')
const assets = {
  version: JSON.parse(read('package.json')).version,
  guideCss,
  css: read('src/style.css'), logo: read('assets/images/logo.svg'), script: result.outputFiles[0].text.replaceAll('</script', '<\\/script'),
  title: data('assets/images/faceoff.webp', 'image/webp'), stage: data('assets/images/bahia.webp', 'image/webp'),
  rio: data('assets/images/rio.webp', 'image/webp'), iguacu: data('assets/images/iguacu.webp', 'image/webp'),
  olinda: data('assets/images/olinda.webp', 'image/webp'),
  font: data('node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2', 'font/woff2'),
  licenses: read('node_modules/three/LICENSE') + '\n' + read('node_modules/@fontsource/anton/LICENSE'),
  mare: data('assets/audio/mare.mp3', 'audio/mpeg'),
  volta: data('assets/audio/volta.mp3', 'audio/mpeg'),
  cheer: data('assets/audio/cheer.wav', 'audio/wav')
}
const page = template('src/index.html').replace('{{css}}', () => assets.css)
  .replace(/{{(\w+)}}/g, (_, key) => assets[key])
mkdirSync('docs', { recursive: true })
writeFileSync('docs/index.html', page)
writeFileSync('docs/controls.html', controls)
writeFileSync('docs/.nojekyll', '')
// Sibling worktrees share a parent. Keep their standalone builds in docs/.
if(!statSync('.git',{throwIfNoEntry:false})?.isFile()) writeFileSync('../roda-rush.html', page)
