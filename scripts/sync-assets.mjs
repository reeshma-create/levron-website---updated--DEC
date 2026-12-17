#!/usr/bin/env node
/**
 * Sync local `public/` media to a remote static host.
 *
 * Examples:
 *   ASSET_SYNC_TARGET=user@host:/var/www/levron-assets npm run sync:assets
 *   ASSET_SYNC_TARGET=./deploy-assets npm run sync:assets
 *   npm run sync:assets -- --dry-run
 *
 * Target must end up with the same path suffixes as public/
 * (`/brand`, `/fof`, `/images`, `/videos`).
 */

import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = path.join(root, 'public') + '/'
const dryRun = process.argv.includes('--dry-run')
const target = process.env.ASSET_SYNC_TARGET?.trim()

if (!existsSync(source)) {
  console.error('Missing public/ directory.')
  process.exit(1)
}

if (!target) {
  console.error(`Set ASSET_SYNC_TARGET to an rsync destination.

  ASSET_SYNC_TARGET=user@host:/var/www/assets npm run sync:assets
  ASSET_SYNC_TARGET=./out-assets npm run sync:assets -- --dry-run

Folders synced: brand/, fof/, images/, videos/ (entire public/).`)
  process.exit(1)
}

const args = [
  '-a',
  '--delete',
  ...(dryRun ? ['--dry-run', '--itemize-changes'] : []),
  source,
  target.endsWith('/') ? target : `${target}/`,
]

console.log(`rsync ${args.join(' ')}`)
const result = spawnSync('rsync', args, { stdio: 'inherit' })
process.exit(result.status ?? 1)
