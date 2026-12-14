const { test, expect } = require('./fixtures');
const TemplateSettingsPage = require('./pages/TemplateSettingsPage');
// 在每个用例结束后（无论成功/失败）重置到初始页面
test.afterEach(async ({ electronApp }) => {
  const window = electronApp?.mainWindow;
  if (window) {
    try {
      // 先检查页面是否还在（如果 Electron 未关闭）
      await window.waitForSelector('body', { timeout: 2000 });

      // 防御性清理：关闭可能残留的 ant-modal 弹窗
      try {
        const modalCloseBtn = window.locator('.ant-modal-wrap .ant-modal-close');
        while (await modalCloseBtn.first().isVisible({ timeout: 1000 }).catch(() => false)) {
          await modalCloseBtn.first().click();
          await window.waitForTimeout(300);
        }
      } catch (e) {
        // 忽略
      }

      // 防御性清理：关闭可能残留的 ant-drawer
      try {
        const drawerCloseBtn = window.locator('.ant-drawer .ant-drawer-close');
        while (await drawerCloseBtn.first().isVisible({ timeout: 1000 }).catch(() => false)) {
          await drawerCloseBtn.first().click();
          await window.waitForTimeout(300);
        }
      } catch (e) {
        // 忽略
      }

      // 重置路由到你应用的初始页面
      await window.evaluate(() => {
        window.location.hash = '#/history';
      });
      // 等待页面内容稳定
      await window.waitForLoadState('domcontentloaded');
      await window.waitForTimeout(1000);

      // 防御性清理：使用 JavaScript 移除所有可能遮挡的浮层元素
      try {
        await window.evaluate(() => {
          // 隐藏 detail-handler-item（原文详情页操作栏）
          document.querySelectorAll('.detail-handler-item').forEach(el => {
            el.style.display = 'none';
          });
          // 隐藏所有 fixed/absolute 定位的遮挡层
          document.querySelectorAll('[style*="position: fixed"], [style*="position: absolute"]').forEach(el => {
            const zIndex = parseInt(window.getComputedStyle(el).zIndex);
            if (zIndex > 100) {
              el.style.display = 'none';
            }
          });
        });
      } catch (e) {
        // 忽略
      }

      await window.waitForTimeout(500);
      console.log('🔄 已重置路由到初始页面');
    } catch (e) {
      // 如果窗口已关闭或页面不可用，忽略错误
      console.warn('⚠️ 路由重置失败（可能窗口已关闭）:', e.message);
    }
  }
});

test('第一个模板开始会议', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.startmeetingFirst();
});


test('第二个模板开始会议', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.startmeetingSecond();
});

test('第三个模板开始会议', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.startmeetingThird();
});



// test('第四个模板开始会议', async ({ electronApp }) => {
//   test.setTimeout(300000);

//   const window = electronApp.mainWindow;
//   const templatePage = new TemplateSettingsPage(window);
//   await templatePage.startmeetingForth();
// });


// test('第五个模板开始会议', async ({ electronApp }) => {
//   test.setTimeout(300000);

//   const window = electronApp.mainWindow;
//   const templatePage = new TemplateSettingsPage(window);
//   await templatePage.startmeetingFive();
// });


// test('第六个模板开始会议', async ({ electronApp }) => {
//   test.setTimeout(300000);

//   const window = electronApp.mainWindow;
//   const templatePage = new TemplateSettingsPage(window);
//   await templatePage.startmeetingSix();
// });

// test('第七个模板开始会议', async ({ electronApp }) => {
//   test.setTimeout(300000);

//   const window = electronApp.mainWindow;
//   const templatePage = new TemplateSettingsPage(window);
//   await templatePage.startmeetingSeven();
// });


// test('第八个模板开始会议', async ({ electronApp }) => {
//   test.setTimeout(300000);

//   const window = electronApp.mainWindow;
//   const templatePage = new TemplateSettingsPage(window);
//   await templatePage.startmeetingEight();
// });



// test('开始local会议', async ({ electronApp }) => {
//   test.setTimeout(300000);

//   const window = electronApp.mainWindow;
//   const templatePage = new TemplateSettingsPage(window);
//   await templatePage.startmeetingLocal();
// });


test('网络波动重连测试', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.testNetworkReconnect();
});


test('断网后重连失败并重新总结', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.testNetworkReconnectFailure();
});


// test('Local会议断网不出现异常弹窗并重新总结', async ({ electronApp }) => {
//   test.setTimeout(300000);

//   const window = electronApp.mainWindow;
//   const templatePage = new TemplateSettingsPage(window);
//   await templatePage.testLocalMeetingNoNetworkError();
// });


test('重新总结断网测试', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.testSummaryNetworkFailure();
});


test('重新总结dify网络波动测试', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.testSummaryNetworkReconnectSuccess();
});


test('重新总结听悟网络波动测试', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.testMeetingNetworkFailureThenResummarize();
});


test('第一次总结网络波动', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.testMeetingNetworkbad();
});
