const { test, expect } = require('./fixtures');
const TemplateSettingsPage = require('./pages/TemplateSettingsPage');
// 在每个用例结束后（无论成功/失败）重置到初始页面
test.afterEach(async ({ electronApp }) => {
  const window = electronApp?.mainWindow;
  if (window) {
    try {
      // 先检查页面是否还在（如果 Electron 未关闭）
      await window.waitForSelector('body', { timeout: 2000 });
      // 重置路由到你应用的初始页面
      await window.evaluate(() => {
        window.location.hash = '#/history';
      });
      // 等待页面内容稳定
      await window.waitForLoadState('domcontentloaded');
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


test('第四个模板开始会议', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.startmeetingForth();
});


test('第五个模板开始会议', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.startmeetingFive();
});


test('第六个模板开始会议', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.startmeetingSix();
});

test('第七个模板开始会议', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.startmeetingSeven();
});


test('第八个模板开始会议', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.startmeetingEight();
});



test('开始local会议', async ({ electronApp }) => {
  test.setTimeout(300000);

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.startmeetingLocal();
});