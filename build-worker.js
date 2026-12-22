import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const files = readdirSync('dist/assets').map(file => '/assets/' + file)
const assets = ['/index.html', ...files]
const script = readFileSync('worker.js', 'utf8')
writeFileSync('dist/sw.js', script.replace('ASSET_LIST\n', JSON.stringify(assets) + '\n'))
