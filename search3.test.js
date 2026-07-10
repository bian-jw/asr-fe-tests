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
const testData = [
  { name: '模板A', apiKey: 'keyA', expected: '创建成功' },
  { name: '模板B', apiKey: 'keyB', expected: '创建成功' },
  { name: '模板C', apiKey: 'keyC', expected: '创建成功' },
];

// 直接用 for...of 循环动态创建测试
for (const data of testData) {
  test(`添加模板 ${data.name}`, async ({ electronApp }) => {

  const window = electronApp.mainWindow;
  const templatePage = new TemplateSettingsPage(window);
  await templatePage.navigate();
  await templatePage.addTemplate(data.name, data.apiKey);
  await expect(window.getByText(data.expected)).toBeVisible();

});
}

// ========== 编辑模板测试数据 ==========
const editTestData = [
  { oldName: '模板A', name: '模板A-改', expected: '更新成功' },
  { oldName: '模板B', name: '模板B-改', expected: '更新成功' },
];

for (const data of editTestData) {
  test(`编辑模板 ${data.oldName}`, async ({ electronApp }) => {
    const window = electronApp.mainWindow;
    const templatePage = new TemplateSettingsPage(window);
    await templatePage.navigate();
    await templatePage.editTemplate(data.oldName, data.name);
    await expect(window.getByText(data.expected)).toBeVisible();
    await expect(window.getByRole('cell', { name: data.name })).toBeVisible();
    await expect(window.getByRole('cell', { name: data.oldName, exact:true})).not.toBeVisible();
	  // 确认弹窗已关闭
    await expect(window.getByRole('dialog')).not.toBeVisible();
  });
}


// ========== 删除模板测试数据 ==========
const deleteTestData = [
  { name: '模板A-改', expected: '删除成功' },
  { name: '模板B-改', expected: '删除成功' },
  { name: '模板C', expected: '删除成功' },

];

for (const data of deleteTestData) {
  test(`删除模板 ${data.name}`, async ({ electronApp }) => {
    const window = electronApp.mainWindow;
    const templatePage = new TemplateSettingsPage(window);
    await templatePage.navigate();
    await templatePage.deleteTemplate(data.name);
    await expect(window.getByText(data.expected)).toBeVisible();
    await expect(window.getByRole('cell', { name: data.name, exact:true})).not.toBeVisible();
	  // 确认弹窗已关闭
    await expect(window.getByRole('dialog')).not.toBeVisible();
  });
}
