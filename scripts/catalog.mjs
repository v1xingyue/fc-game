import {existsSync, readFileSync} from 'node:fs'

// Keep the web build and the portable HTML's embedded audio in the same order.
const catalog = JSON.parse(readFileSync('src/music.json', 'utf8'))
catalog.songs = catalog.songs.filter(song => !song.optional || existsSync('public/' + song.file))
export default catalog
