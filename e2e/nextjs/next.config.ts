import { realpathSync } from "node:fs"
import { resolve } from "node:path"
import type { NextConfig } from "next"

// During development @javaabu/i18n links outside the Onu workspace. Turbopack
// needs both checkouts under its root to follow that symlink.
const linked = realpathSync("node_modules/@javaabu/i18n") === resolve("../../../i18n")

const nextConfig: NextConfig = linked ? { turbopack: { root: resolve("../../..") } } : {}

export default nextConfig
