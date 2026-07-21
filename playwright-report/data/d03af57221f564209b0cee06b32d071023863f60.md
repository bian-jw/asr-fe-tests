# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: startmeeting.test.js >> 第一次总结听悟网络波动
- Location: startmeeting.test.js:161:1

# Error details

```
Error: locator.click: Target page, context or browser has been closed
Call log:
  - waiting for getByRole('button', { name: '音频 音频文档' })
    - locator resolved to <button class="download-option option-delayed">…</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div tabindex="-1" class="ant-modal-wrap">…</div> intercepts pointer events
    - retrying click action
    - waiting 20ms
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - <div tabindex="-1" class="ant-modal-wrap">…</div> intercepts pointer events
  2 × retrying click action
      - waiting 100ms
      - waiting for element to be visible, enabled and stable
      - element is not visible
  - retrying click action
    - waiting 500ms
    - waiting for element to be visible, enabled and stable
  - element was detached from the DOM, retrying

```

```
Error: tracing.stop: ENOENT: no such file or directory, open '/tmp/playwright-artifacts-0TE52m/resources/page@75cab1c8633242384d4afe654c1ad538-1784616212949.jpeg'
```

# Test source

```ts
  1  | const { test: base, expect } = require('@playwright/test');
  2  | const { _electron: electron } = require('playwright');
  3  | 
  4  | // 用 base.extend 扩展 test 对象
  5  | let test = base.extend({
  6  |   electronApp: [   // fixture 名称
  7  |     async ({}, use) => {
  8  |       console.log('🚀 全局启动 Electron...');
  9  |       const app = await electron.launch({
  10 | 	      executablePath: '/home/nvidia/.local/share/asr-fe/asr-fe',
  11 | 	      recordVideo: { dir: './test-results/videos' }
  12 |       });
  13 |       const window = await app.firstWindow();
  14 |   //网络空闲指的就是：浏览器在一段时间内（比如 500 毫秒）不再发出任何新的网络请求，说明页面需要的数据基本都加载完了，界面也应该渲染出来了。
  15 | //      await window.waitForLoadState('networkidle');
  16 |       await window.waitForLoadState('domcontentloaded');
  17 | 
  18 | 
  19 |       // 将 window 挂在 app 上，方便测试里直接用
  20 |       app.mainWindow = window;
  21 | 
  22 |       // 启动 tracing
  23 |       const context = app.context();
  24 |       if (context) {
  25 |         await context.tracing.start({ 
  26 |           screenshots: true, 
  27 |           snapshots: true 
  28 |         });
  29 |         console.log('📝 Tracing 已启动');
  30 |       }
  31 | 
  32 |       // 使用 use(app) 把 app 暴露给测试
  33 |       await use(app);
  34 | 
  35 |       // 所有测试结束后，执行清理
  36 |       console.log('🧹 关闭 Electron');
  37 |       // 确保 tracing 已停止（如果 afterEach 没有停止的话）
  38 |       try {
  39 |         const ctx = app.context();
  40 |         if (ctx) {
  41 |           await ctx.tracing.stop();
  42 |         }
  43 |       } catch (e) {
  44 |         // tracing 可能已经停止，忽略错误
  45 |       }
  46 |       // 只有在 stop 完成之后，才能关闭浏览器或退出进程
  47 |       await app.close();
  48 |     },
  49 |     { scope: 'worker' }   // ← 关键：worker 级别，同一个文件只启动一次
  50 |   ]
  51 | });
  52 | 
  53 | // ✅ 全局失败截图钩子 + 每个用例独立保存 trace
  54 | test.afterEach(async ({ electronApp }, testInfo) => {
  55 |   // 停止 tracing 并保存独立文件
  56 |   const context = electronApp?.context();
  57 |   if (context) {
  58 |     const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  59 |     const cleanTitle = testInfo.title.replace(/\s+/g, '_');
  60 |     const tracePath = `test-results/trace-${cleanTitle}-${timestamp}.zip`;
> 61 |     await context.tracing.stop({ path: tracePath });
     |                           ^ Error: tracing.stop: ENOENT: no such file or directory, open '/tmp/playwright-artifacts-0TE52m/resources/page@75cab1c8633242384d4afe654c1ad538-1784616212949.jpeg'
  62 |     console.log(`📝 Trace 已保存: ${tracePath}`);
  63 |     
  64 |     // 为下一个用例重新启动 tracing
  65 |     await context.tracing.start({ 
  66 |       screenshots: true, 
  67 |       snapshots: true 
  68 |     });
  69 |   }
  70 | 
  71 |   // 失败时截图
  72 |   if (testInfo.status !== 'passed' && testInfo.status !== 'skipped') {
  73 |     const window = electronApp?.mainWindow;
  74 |     if (window) {
  75 |       try {
  76 |         // 确保页面仍然可用（Electron 未提前关闭）
  77 |         await window.waitForSelector('body', { timeout: 2000 });
  78 |         const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  79 |         const cleanTitle = testInfo.title.replace(/\s+/g, '_');
  80 |         const filePath = `test-results/failure-${cleanTitle}-${timestamp}.png`;
  81 |         await window.screenshot({ path: filePath });
  82 |         console.log(`📸 失败截图已保存: ${filePath}`);
  83 |       } catch (e) {
  84 |         console.warn('⚠️ 截图失败（可能窗口已关闭）:', e.message);
  85 |       }
  86 |     }
  87 |   }
  88 | });
  89 | 
  90 | module.exports = { test, expect };
```