// home-ui for apps built with Vite. They import the CSS, and home-ui-sort.js, themselves (import 'home-ui/home-ui.css'); this plugin hands out
// home-ui-theme.js as the plain file a page loads in <head>, while developing and in the build.
//
//   import homeUi from 'home-ui/vite.js'
//   plugins: [homeUi()]                                          // /home-ui-theme.js
//   plugins: [homeUi({ at: '/projects/home-ui/', all: true })]   // every file there, for pages that link them
import { readFileSync } from 'node:fs'

const FILES = ['home-ui.css', 'home-ui-icons.css', 'home-ui-theme.js', 'home-ui-sort.js']
const read = (name) => readFileSync(new URL(name, import.meta.url))

export default function homeUi({ at = '/', all = false } = {}) {
  const names = all ? FILES : ['home-ui-theme.js']
  return {
    name: 'home-ui',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = names.find((n) => req.url.split('?')[0] === at + n)
        if (!name) return next()
        res.setHeader('Content-Type', `${name.endsWith('.js') ? 'text/javascript' : 'text/css'}; charset=utf-8`)
        res.end(read(name))
      })
    },
    generateBundle() {
      for (const name of names) this.emitFile({ type: 'asset', fileName: at.slice(1) + name, source: read(name) })
    },
  }
}
