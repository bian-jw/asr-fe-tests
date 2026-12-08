# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: startmeeting.test.js >> 第一个模板开始会议
- Location: startmeeting.test.js:24:1

# Error details

```
TimeoutError: page.screenshot: Timeout 30000ms exceeded.
Call log:
  - taking page screenshot

```

# Test source

```ts
  1   | const { test: base, expect } = require('@playwright/test');
  2   | const { _electron: electron } = require('playwright');
  3   | 
  4   | // 用 base.extend 扩展 test 对象
  5   | let test = base.extend({
  6   |   electronApp: [   // fixture 名称
  7   |     async ({}, use) => {
  8   |       console.log('🚀 全局启动 Electron...');
  9   |       const app = await electron.launch({
  10  | 	      executablePath: '/home/nvidia/.local/share/asr-fe/asr-fe',
  11  | 	      recordVideo: { dir: './test-results/videos' }
  12  |       });
  13  | //       const window = await app.firstWindow();                                                                       
  14  | //   //网络空闲指的就是：浏览器在一段时间内（比如 500 毫秒）不再发出任何新的网络请求，说明页面需要的数据基本都加载完了，界面也应该渲染出来了。
  15  | // //      await window.waitForLoadState('networkidle');
  16  | //       await window.waitForLoadState('domcontentloaded');
  17  | 
  18  | 
  19  |       // 观察后续有没有新窗口出现
  20  |       app.on('window', (w) => console.log('新窗口出现, URL =', JSON.stringify(w.url())));
  21  | 
  22  |       const window = await app.firstWindow();
  23  |       console.log('firstWindow URL =', JSON.stringify(window.url()));
  24  | 
  25  |       // 每 1.5 秒打印一次所有窗口，共 15 秒
  26  |       for (let i = 0; i < 10; i++) {
  27  |         await new Promise(r => setTimeout(r, 1500));
  28  |         console.log(`t=${(i + 1) * 1.5}s 窗口数=${app.windows().length}`,
  29  |           'URLs=', app.windows().map(w => JSON.stringify(w.url())).join(' | '));
  30  |       }
  31  | 
  32  |       // 截图，看 Playwright 眼里这个窗口到底是什么样
> 33  |       await window.screenshot({ path: 'test-results/debug-window.png' });
      |                    ^ TimeoutError: page.screenshot: Timeout 30000ms exceeded.
  34  | 
  35  | 
  36  |       
  37  | 
  38  | 
  39  |       // 将 window 挂在 app 上，方便测试里直接用
  40  |       app.mainWindow = window;
  41  | 
  42  |       // 启动 tracing
  43  |       const context = app.context();
  44  |       if (context) {
  45  |         await context.tracing.start({ 
  46  |           screenshots: true, 
  47  |           snapshots: true 
  48  |         });
  49  |         console.log('📝 Tracing 已启动');
  50  |       }
  51  | 
  52  |       // 使用 use(app) 把 app 暴露给测试
  53  |       await use(app);
  54  | 
  55  |       // 所有测试结束后，执行清理
  56  |       console.log('🧹 关闭 Electron');
  57  |       // 确保 tracing 已停止（如果 afterEach 没有停止的话）
  58  |       try {
  59  |         const ctx = app.context();
  60  |         if (ctx) {
  61  |           await ctx.tracing.stop();
  62  |         }
  63  |       } catch (e) {
  64  |         // tracing 可能已经停止，忽略错误
  65  |       }
  66  |       // 只有在 stop 完成之后，才能关闭浏览器或退出进程
  67  |       await app.close();
  68  |     },
  69  |     { scope: 'worker' }   // ← 关键：worker 级别，同一个文件只启动一次
  70  |   ]
  71  | });
  72  | 
  73  | // ✅ 全局失败截图钩子 + 每个用例独立保存 trace
  74  | test.afterEach(async ({ electronApp }, testInfo) => {
  75  |   // 停止 tracing 并保存独立文件
  76  |   const context = electronApp?.context();
  77  |   if (context) {
  78  |     const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  79  |     const cleanTitle = testInfo.title.replace(/\s+/g, '_');
  80  |     const tracePath = `test-results/trace-${cleanTitle}-${timestamp}.zip`;
  81  |     await context.tracing.stop({ path: tracePath });
  82  |     console.log(`📝 Trace 已保存: ${tracePath}`);
  83  |     
  84  |     // 为下一个用例重新启动 tracing
  85  |     await context.tracing.start({ 
  86  |       screenshots: true, 
  87  |       snapshots: true 
  88  |     });
  89  |   }
  90  | 
  91  |   // 失败时截图
  92  |   if (testInfo.status !== 'passed' && testInfo.status !== 'skipped') {
  93  |     const window = electronApp?.mainWindow;
  94  |     if (window) {
  95  |       try {
  96  |         // 确保页面仍然可用（Electron 未提前关闭）
  97  |         await window.waitForSelector('body', { timeout: 2000 });
  98  |         const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  99  |         const cleanTitle = testInfo.title.replace(/\s+/g, '_');
  100 |         const filePath = `test-results/failure-${cleanTitle}-${timestamp}.png`;
  101 |         await window.screenshot({ path: filePath });
  102 |         console.log(`📸 失败截图已保存: ${filePath}`);
  103 |       } catch (e) {
  104 |         console.warn('⚠️ 截图失败（可能窗口已关闭）:', e.message);
  105 |       }
  106 |     }
  107 |   }
  108 | });
  109 | 
  110 | module.exports = { test, expect };
  111 | 
```