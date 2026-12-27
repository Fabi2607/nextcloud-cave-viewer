// Puts the app together in build/caveviewer: the PHP side, and the built viewer from the cave-viewer package.
import { copyFileSync, cpSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { notices } from './notices.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), out = join(root, 'build/caveviewer')
const dist = join(root, 'node_modules/cave-viewer/dist')

for (const dir of ['appinfo', 'img', 'lib', 'templates']) cpSync(join(root, dir), join(out, dir), { recursive: true })
for (const file of ['LICENSE', 'CHANGELOG.md', 'SECURITY.md']) copyFileSync(join(root, file), join(out, file))
writeFileSync(join(out, 'THIRD-PARTY.txt'), notices(root))

const scripts = readdirSync(join(dist, 'assets'))
if (scripts.length !== 1 || !scripts[0].endsWith('.js')) throw new Error(`Expected the viewer as one script, found: ${scripts.join(', ')}`)
copyFileSync(join(dist, 'assets', scripts[0]), join(out, 'js/viewer.js'))

// Nextcloud makes the page itself (templates/viewer.php), with its own permission for the script. What it takes over
// from the viewer's page are the styles and the body; the parts for installing it as an app are left out.
const html = readFileSync(join(dist, 'index.html'), 'utf8')
const part = (tag) => {
  const found = [...html.matchAll(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))]
  if (found.length !== 1) throw new Error(`Expected one <${tag}> in the viewer's page, found ${found.length}`)
  return found[0][1].trim()
}
writeFileSync(join(out, 'viewer.css'), part('style'))
writeFileSync(join(out, 'viewer.html'), part('body').replace(/<script[\s\S]*?<\/script>/g, '').trim())
