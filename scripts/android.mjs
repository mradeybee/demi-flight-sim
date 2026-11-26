import { spawnSync } from "node:child_process"
import path from "node:path"
import { fileURLToPath } from "node:url"

const androidDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../android")
const args = process.argv.slice(2)
if (!args.length) args.push("assembleDebug")

const command = process.platform === "win32" ? "gradlew.bat" : "sh"
const commandArgs = process.platform === "win32" ? args : ["gradlew", ...args]
const result = spawnSync(command, commandArgs, {
  cwd: androidDir,
  stdio: "inherit",
  shell: process.platform === "win32",
})

if (result.error) {
  console.error(result.error.message)
  process.exit(1)
}
process.exit(result.status ?? 1)
