import { cpSync } from 'node:fs'

// Match the Docker runner, including files Next omits from the standalone trace.
cpSync('public', '.next/standalone/public', { recursive: true })
cpSync('.next/static', '.next/standalone/.next/static', { recursive: true })
process.env.HOSTNAME = 'localhost'
process.env.PORT = '3000'
await import('../../.next/standalone/server.js')
