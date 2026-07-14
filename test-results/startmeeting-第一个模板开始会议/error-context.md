# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: startmeeting.test.js >> 第一个模板开始会议
- Location: startmeeting.test.js:24:1

# Error details

```
Error: electron.launch: Target page, context or browser has been closed
Browser logs:

<launching> /home/nvidia/.local/share/asr-fe/asr-fe --no-sandbox --inspect=0 --remote-debugging-port=0
<launched> pid=301192
[pid=301192][err] Debugger listening on ws://127.0.0.1:43547/5c37a2e2-4f2e-438a-a54c-0d930e88248f
[pid=301192][err] For help, see: https://nodejs.org/en/docs/inspector
[pid=301192][err] Debugger attached.
[pid=301192][out] 性能优化启动参数已设置
[pid=301192][err] 
[pid=301192][err] DevTools listening on ws://127.0.0.1:46203/devtools/browser/a1a91acd-d148-4a13-8c92-ea721b85f348
[pid=301192][out] 单实例锁未获取，退出应用
[pid=301192][err] [301220:0713/070317.340296:ERROR:ui/gl/init/gl_factory.cc:102] Requested GL implementation (gl=none,angle=none) not found in allowed implementations: [(gl=egl-angle,angle=default)].
[pid=301192][err] [301220:0713/070317.353520:ERROR:components/viz/service/main/viz_main_impl.cc:189] Exiting GPU process due to errors during initialization
Call log:
  - <launching> /home/nvidia/.local/share/asr-fe/asr-fe --no-sandbox --inspect=0 --remote-debugging-port=0
  - <launched> pid=301192
  - [pid=301192][err] Debugger listening on ws://127.0.0.1:43547/5c37a2e2-4f2e-438a-a54c-0d930e88248f
  - [pid=301192][err] For help, see: https://nodejs.org/en/docs/inspector
  - <ws connecting> ws://127.0.0.1:43547/5c37a2e2-4f2e-438a-a54c-0d930e88248f
  - <ws connected> ws://127.0.0.1:43547/5c37a2e2-4f2e-438a-a54c-0d930e88248f
  - [pid=301192][err] Debugger attached.
  - [pid=301192][out] 性能优化启动参数已设置
  - [pid=301192][err]
  - [pid=301192][err] DevTools listening on ws://127.0.0.1:46203/devtools/browser/a1a91acd-d148-4a13-8c92-ea721b85f348
  - <ws connecting> ws://127.0.0.1:46203/devtools/browser/a1a91acd-d148-4a13-8c92-ea721b85f348
  - [pid=301192][out] 单实例锁未获取，退出应用
  - [pid=301192][err] [301220:0713/070317.340296:ERROR:ui/gl/init/gl_factory.cc:102] Requested GL implementation (gl=none,angle=none) not found in allowed implementations: [(gl=egl-angle,angle=default)].
  - [pid=301192][err] [301220:0713/070317.353520:ERROR:components/viz/service/main/viz_main_impl.cc:189] Exiting GPU process due to errors during initialization
  - <ws connected> ws://127.0.0.1:46203/devtools/browser/a1a91acd-d148-4a13-8c92-ea721b85f348
  - <ws disconnected> ws://127.0.0.1:43547/5c37a2e2-4f2e-438a-a54c-0d930e88248f code=1005 reason=
  - <ws disconnected> ws://127.0.0.1:46203/devtools/browser/a1a91acd-d148-4a13-8c92-ea721b85f348 code=1006 reason=
  - [pid=301192] <kill>
  - [pid=301192] <will force kill>
  - [pid=301192] <process did exit: exitCode=0, signal=null>
  - [pid=301192] starting temporary directories cleanup
  - [pid=301192] finished temporary directories cleanup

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
> 9  |       const app = await electron.launch({
     |                   ^ Error: electron.launch: Target page, context or browser has been closed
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
  22 |       // 使用 use(app) 把 app 暴露给测试
  23 |       await use(app);
  24 | 
  25 |       // 所有测试结束后，执行清理
  26 |       console.log('🧹 关闭 Electron');
  27 |       await app.close();
  28 |     },
  29 |     { scope: 'worker' }   // ← 关键：worker 级别，同一个文件只启动一次
  30 |   ]
  31 | });
  32 | // ✅ 全局失败截图钩子
  33 | test.afterEach(async ({ electronApp }, testInfo) => {
  34 |   if (testInfo.status !== 'passed' && testInfo.status !== 'skipped') {
  35 |     const window = electronApp?.mainWindow;
  36 |     if (window) {
  37 |       try {
  38 |         // 确保页面仍然可用（Electron 未提前关闭）
  39 |         await window.waitForSelector('body', { timeout: 2000 });
  40 |         const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  41 |         const cleanTitle = testInfo.title.replace(/\s+/g, '_');
  42 |         const filePath = `test-results/failure-${cleanTitle}-${timestamp}.png`;
  43 |         await window.screenshot({ path: filePath });
  44 |         console.log(`📸 失败截图已保存: ${filePath}`);
  45 |       } catch (e) {
  46 |         console.warn('⚠️ 截图失败（可能窗口已关闭）:', e.message);
  47 |       }
  48 |     }
  49 |   }
  50 | });
  51 | 
  52 | module.exports = { test, expect };
  53 | 
  54 | 
```