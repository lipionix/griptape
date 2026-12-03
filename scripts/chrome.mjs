// System Chrome for scripts. The bundled Playwright browser is not installed.
// SwiftShader: headless has no GPU, so fps here is not representative (docs/testing.md).
export const chromeLaunch = {
  channel: process.env.PW_CHANNEL || 'chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
}
