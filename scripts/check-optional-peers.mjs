#!/usr/bin/env node
// Builds e2e/optional-peers (a Next.js app without Onu's optional peers) against a packed
// copy of @javaabu/onu, with webpack and with Turbopack. Run `pnpm build` first.
// Outside the workspace on purpose: there, every peer resolves from the monorepo.
import { execFileSync } from "node:child_process"
import { cpSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"

const root = resolve(import.meta.dirname, "..")
const work = mkdtempSync(join(tmpdir(), "onu-optional-peers-"))
const run = (cmd, args, cwd) =>
  execFileSync(cmd, args, { cwd, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } })

try {
  run("pnpm", ["pack", "--pack-destination", work], join(root, "packages/onu"))
  const tarball = join(
    work,
    readdirSync(work).find((f) => f.endsWith(".tgz")),
  )
  const app = join(work, "app")
  cpSync(join(root, "e2e/optional-peers"), app, { recursive: true })
  const pkgPath = join(app, "package.json")
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"))
  pkg.dependencies["@javaabu/onu"] = `file:${tarball}`
  // Pack a linked development copy so the isolated app cannot resolve its dev dependencies.
  const i18n = join(root, "packages/onu/node_modules/@javaabu/i18n")
  if (realpathSync(i18n) === resolve(root, "../i18n")) {
    const name = execFileSync("npm", ["pack", "--silent", "--ignore-scripts", "--pack-destination", work], {
      cwd: i18n,
      encoding: "utf8",
    }).trim()
    pkg.dependencies["@javaabu/i18n"] = `file:${join(work, name)}`
  }
  writeFileSync(pkgPath, JSON.stringify(pkg))
  // npm, not pnpm: a plain app install, outside the workspace. Optional peers are not installed.
  run("npm", ["install", "--no-audit", "--no-fund", "--legacy-peer-deps"], app)
  for (const bundler of ["--webpack", "--turbopack"]) {
    console.log(`\n▶ next build ${bundler}`)
    run("npx", ["next", "build", bundler], app)
  }
  console.log("\n✓ The app builds with webpack and Turbopack without Onu's optional peers")
} finally {
  rmSync(work, { recursive: true, force: true })
}
