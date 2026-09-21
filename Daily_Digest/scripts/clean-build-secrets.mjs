import { rm } from 'node:fs/promises'

await rm('dist/daily_digest/.dev.vars', { force: true })
