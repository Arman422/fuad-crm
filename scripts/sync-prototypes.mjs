#!/usr/bin/env node
/**
 * Single source of truth: repo-root `prototypes/`.
 * Copies into `public/prototypes/` so Vite (and Vercel) serve them at `/prototypes/`.
 */
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, 'prototypes')
const target = join(root, 'public', 'prototypes')

if (!existsSync(source)) {
  console.error(`sync-prototypes: missing source ${source}`)
  process.exit(1)
}

rmSync(target, { recursive: true, force: true })
mkdirSync(dirname(target), { recursive: true })
cpSync(source, target, { recursive: true })
console.log('Synced prototypes/ → public/prototypes/ (served at /prototypes/)')
