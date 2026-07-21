const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  workers: 1,   // 强制所有测试文件在一个 worker 中串行执行
  timeout: 50000, // 全局测试超时，单位 ms，可根据需要调整
  testDir: './',                  // 测试文件目录        
  expect: { timeout: 10 * 1000 }, // 断言超时
  reporter: [
    ['html'],                   // 生成 HTML 报告
    ['json', { outputFile: 'test-results.json' }] // 可选：同时生成 JSON 报告
  ],
  retries: 0,                     // 失败重试1次
  use: {
	//失败时自动截图、录像，并在 test-results/ 下生成资料 not yet  use
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'off',                    // 改为 off，由 fixtures.js 手动管理 tracing
  },
});
