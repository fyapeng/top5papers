const { setTimeout: sleep } = require('node:timers/promises')

// deploy-pages emits this error before it sends a deployment request.
const missingArtifact = '::error::Error: No artifacts named "github-pages" were found for this workflow run.'

module.exports = async function deploy(exec, core) {
  const delays = [5000, 10000]
  for (let attempt = 0; ; attempt++) {
    const { exitCode, stdout } = await exec.getExecOutput(
      process.execPath, ['.pages-publisher/dist/index.js'], { ignoreReturnCode: true }
    )
    if (exitCode === 0) return

    const missing = stdout.split(/\r?\n/).some(line => line.startsWith(missingArtifact))
    if (!missing || attempt === delays.length) {
      throw new Error(`Pages publisher failed (exit ${exitCode}). See its output above.`)
    }

    const delay = delays[attempt]
    core.warning(`The uploaded Pages artifact is not visible yet. Retrying in ${delay / 1000}s.`)
    await sleep(delay)
  }
}
