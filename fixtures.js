const { test: base, expect } = require('@playwright/test');
const { _electron: electron } = require('playwright');

// 用 base.extend 扩展 test 对象
let test = base.extend({
  electronApp: [   // fixture 名称
    async ({}, use) => {
      console.log('🚀 全局启动 Electron...');
      const app = await electron.launch({
	      executablePath: '/home/m6s/.local/share/asr-fe/asr-fe',
	      recordVideo: { dir: './test-results/videos' }
      });
//       const window = await app.firstWindow();                                                                       
//   //网络空闲指的就是：浏览器在一段时间内（比如 500 毫秒）不再发出任何新的网络请求，说明页面需要的数据基本都加载完了，界面也应该渲染出来了。
// //      await window.waitForLoadState('networkidle');
//       await window.waitForLoadState('domcontentloaded');


      // 观察后续有没有新窗口出现
      app.on('window', (w) => console.log('新窗口出现, URL =', JSON.stringify(w.url())));

      const window = await app.firstWindow();
      console.log('firstWindow URL =', JSON.stringify(window.url()));

      // 每 1.5 秒打印一次所有窗口，共 15 秒
      for (let i = 0; i < 10; i++) {
        await new Promise(r => setTimeout(r, 1500));
        console.log(`t=${(i + 1) * 1.5}s 窗口数=${app.windows().length}`,
          'URLs=', app.windows().map(w => JSON.stringify(w.url())).join(' | '));
      }

      // 截图，看 Playwright 眼里这个窗口到底是什么样
      await window.screenshot({ path: 'test-results/debug-window.png' });


      


      // 将 window 挂在 app 上，方便测试里直接用
      app.mainWindow = window;

      // 启动 tracing
      const context = app.context();
      if (context) {
        await context.tracing.start({ 
          screenshots: true, 
          snapshots: true 
        });
        console.log('📝 Tracing 已启动');
      }

      // 使用 use(app) 把 app 暴露给测试
      await use(app);

      // 所有测试结束后，执行清理
      console.log('🧹 关闭 Electron');
      // 确保 tracing 已停止（如果 afterEach 没有停止的话）
      try {
        const ctx = app.context();
        if (ctx) {
          await ctx.tracing.stop();
        }
      } catch (e) {
        // tracing 可能已经停止，忽略错误
      }
      // 只有在 stop 完成之后，才能关闭浏览器或退出进程
      await app.close();
    },
    { scope: 'worker' }   // ← 关键：worker 级别，同一个文件只启动一次
  ]
});

// ✅ 全局失败截图钩子 + 每个用例独立保存 trace
test.afterEach(async ({ electronApp }, testInfo) => {
  // 停止 tracing 并保存独立文件
  const context = electronApp?.context();
  if (context) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const cleanTitle = testInfo.title.replace(/\s+/g, '_');
    const tracePath = `test-results/trace-${cleanTitle}-${timestamp}.zip`;
    await context.tracing.stop({ path: tracePath });
    console.log(`📝 Trace 已保存: ${tracePath}`);
    
    // 为下一个用例重新启动 tracing
    await context.tracing.start({ 
      screenshots: true, 
      snapshots: true 
    });
  }

  // 失败时截图
  if (testInfo.status !== 'passed' && testInfo.status !== 'skipped') {
    const window = electronApp?.mainWindow;
    if (window) {
      try {
        // 确保页面仍然可用（Electron 未提前关闭）
        await window.waitForSelector('body', { timeout: 2000 });
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const cleanTitle = testInfo.title.replace(/\s+/g, '_');
        const filePath = `test-results/failure-${cleanTitle}-${timestamp}.png`;
        await window.screenshot({ path: filePath });
        console.log(`📸 失败截图已保存: ${filePath}`);
      } catch (e) {
        console.warn('⚠️ 截图失败（可能窗口已关闭）:', e.message);
      }
    }
  }
});

module.exports = { test, expect };
