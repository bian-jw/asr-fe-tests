// pges/TemplateSettingsPage.js
const { expect } = require('@playwright/test');

class TemplateSettingsPage {
  constructor(window) {
    this.window = window;
    // 核心元素定位器（集中管理）
    this.addButton = window.getByRole('button', { name: 'plus 添加' });
    this.templateNameInput = window.getByRole('textbox', { name: '* 模板名称' });
    this.apiKeyInput = window.getByRole('textbox', { name: '* API Key' });
    this.saveButton = window.getByRole('button', { name: '保 存' });
    this.successMessage = window.getByText('创建成功');
    this.menuSetting = window.getByRole('menuitem', { name: 'setting 设置' });
    this.templateSettingLink = window.getByText('模板设置');

  }

  async navigate() {
    await this.menuSetting.click();
    await this.templateSettingLink.click();
  }

  async addTemplate(name, apiKey) {
    await this.addButton.click();
    await this.templateNameInput.fill(name);
    await this.apiKeyInput.fill(apiKey);
    await this.saveButton.click();
  }
  async editTemplate(oldName, name) {
    // 1. 在模板列表中找到目标模板的编辑按钮（假设每行有个编辑图标）
    //  await this.window.pause();
    const row = this.window.getByRole('row', { name: oldName });
    await row.getByRole('button', { name: '编 辑' }).click();
    await this.templateNameInput.fill(name);
    await this.saveButton.click();
  }

  async deleteTemplate(name) {
    const row = this.window.getByRole('row', { name: name });
    await row.getByRole('button', { name: '删 除' }).click();
    await this.window.getByRole('tooltip').getByRole('button', { name: '删 除' }).click();
  }

  async startmeetingSecond() {
    await this.menuSetting.click();
    await this.window.getByRole('button', { name: '保存设置' }).click();
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    // 3. 等待抽屉根容器稳定可见
    await this.window.locator('video').click();

    // 3. 等待抽屉的结束按钮可见并点击
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();
    await this.window.getByRole('button', { name: '总 结' }).click();
    // await this.window.locator('span').filter({ hasText: '通用会议' }).nth(1).click();
    // 重新打开下拉框：再次点击 Select 控件（.ant-select-selector）
    // await this.window.locator('.ant-select').click();
    // await this.window.locator('div').filter({ hasText: /^研讨会议$/ }).nth(1).click();

    // 点击 Select 容器（下拉框会短暂出现）
    await this.window.locator('.ant-select').click();

    // 立刻使用键盘操作（即使下拉框很快关闭，这些按键也会在短暂出现期间生效）
    await this.window.keyboard.press('ArrowDown'); // 打开下拉并聚焦第一个选项
    await this.window.keyboard.press('ArrowUp'); 
    await this.window.keyboard.press('Enter');      // 选中
    // await this.window.locator('div').filter({ hasText: /^交大安泰研讨$/ }).first().click();
    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.waitForTimeout(30000);
    await this.window.getByRole('button', { name: '确认总结' }).click();


    // await this.window.pause();
    //^重新总结$ 意思是以重新开头总结结尾
    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 1800000 });
    // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
    await this.window.getByText('交大安泰通用').first().click();

    await this.window.locator('.anticon.anticon-download > svg').first().click();

    // await this.window.pause();




    // const Jimp = require('jimp');
    // const jsQR = require('jsqr');

    // 定位二维码元素（假设是 <canvas> 或 <img>）
    const qrElement = this.window.locator('img'); // 根据实际选择器调整

    // 截取该元素的截图并获取二进制数据
    const screenshot = await qrElement.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
    console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');
    // // 用 Jimp 读取图像，提取像素数据
    // const image = await Jimp.read(screenshot);
    // const imageData = {
    //   data: new Uint8ClampedArray(image.bitmap.data),
    //   width: image.bitmap.width,
    //   height: image.bitmap.height
    // };
    // // 使用 jsQR 解码
    // const code = jsQR(imageData.data, imageData.width, imageData.height);
    // if (code) {
    //   console.log('二维码内容:', code.data);
    //   // 例如进行断言
    //   expect(code.data).toContain('时间');
    // } else {
    //   throw new Error('未识别到二维码');
    // }


    await this.window.getByRole('button', { name: 'Close' }).click();
    await this.window.getByText('查看原文').click();
    await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
    await this.window.getByRole('button', { name: '原文 文本文档' }).click();
    await this.window.getByRole('button', { name: '音频 音频文档' }).click();
    await this.window.getByRole('button', { name: '确认下载' }).click();
    // const qrElementDoc = this.window.locator('img'); // 根据实际选择器调整
    const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img')
    // await this.window.pause();
    // 截取该元素的截图并获取二进制数据
    const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
    console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  }




    async startmeetingFirst() {
    await this.menuSetting.click();
    await this.window.getByRole('button', { name: '保存设置' }).click();
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    // 3. 等待抽屉根容器稳定可见
    await this.window.locator('video').click();

    // 3. 等待抽屉的结束按钮可见并点击
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-select').click();

    // 立刻使用键盘操作（即使下拉框很快关闭，这些按键也会在短暂出现期间生效）
    // await this.window.keyboard.press('ArrowDown'); // 打开下拉并聚焦第一个选项
    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.waitForTimeout(30000);
    await this.window.getByRole('button', { name: '确认总结' }).click();

    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 1800000 });
    // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
    await this.window.getByText('通用').first().click();

    await this.window.locator('.anticon.anticon-download > svg').first().click();

    const qrElement = this.window.locator('img'); // 根据实际选择器调整

    // 截取该元素的截图并获取二进制数据
    const screenshot = await qrElement.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
    console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');

    await this.window.getByRole('button', { name: 'Close' }).click();
    await this.window.getByText('查看原文').click();
    await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
    await this.window.getByRole('button', { name: '原文 文本文档' }).click();
    await this.window.getByRole('button', { name: '音频 音频文档' }).click();
    await this.window.getByRole('button', { name: '确认下载' }).click();
    // const qrElementDoc = this.window.locator('img'); // 根据实际选择器调整
    const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img')
    // await this.window.pause();
    // 截取该元素的截图并获取二进制数据
    const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
    console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  }






    async startmeetingThird() {
    await this.menuSetting.click();
    await this.window.getByRole('button', { name: '保存设置' }).click();
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    // 3. 等待抽屉根容器稳定可见
    await this.window.locator('video').click();

    // 3. 等待抽屉的结束按钮可见并点击
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-select').click();

    // 立刻使用键盘操作（即使下拉框很快关闭，这些按键也会在短暂出现期间生效）
    await this.window.keyboard.press('ArrowDown'); // 打开下拉并聚焦第一个选项
    await this.window.keyboard.press('ArrowDown');   
    await this.window.keyboard.press('Enter');   

    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.waitForTimeout(30000);
    await this.window.getByRole('button', { name: '确认总结' }).click();

    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 1800000 });
    // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
    await this.window.getByText('yingwen通用').first().click();

    await this.window.locator('.anticon.anticon-download > svg').first().click();

    const qrElement = this.window.locator('img'); // 根据实际选择器调整

    // 截取该元素的截图并获取二进制数据
    const screenshot = await qrElement.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
    console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');

    await this.window.getByRole('button', { name: 'Close' }).click();
    await this.window.getByText('查看原文').click();
    await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
    await this.window.getByRole('button', { name: '原文 文本文档' }).click();
    await this.window.getByRole('button', { name: '音频 音频文档' }).click();
    await this.window.getByRole('button', { name: '确认下载' }).click();
    // const qrElementDoc = this.window.locator('img'); // 根据实际选择器调整
    const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img')
    // await this.window.pause();
    // 截取该元素的截图并获取二进制数据
    const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
    console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  }



    async startmeetingForth() {
    await this.menuSetting.click();
    await this.window.getByRole('button', { name: '保存设置' }).click();
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    // 3. 等待抽屉根容器稳定可见
    await this.window.locator('video').click();

    // 3. 等待抽屉的结束按钮可见并点击
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-select').click();

    // 立刻使用键盘操作（即使下拉框很快关闭，这些按键也会在短暂出现期间生效）
    await this.window.keyboard.press('ArrowDown'); // 打开下拉并聚焦第一个选项
    await this.window.keyboard.press('ArrowDown');   
      await this.window.keyboard.press('ArrowDown'); 
    await this.window.keyboard.press('Enter');   

    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.waitForTimeout(30000);
    await this.window.getByRole('button', { name: '确认总结' }).click();

    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 1800000 });
    // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
    await this.window.getByText('yingwen研讨').first().click();

    await this.window.locator('.anticon.anticon-download > svg').first().click();

    const qrElement = this.window.locator('img'); // 根据实际选择器调整

    // 截取该元素的截图并获取二进制数据
    const screenshot = await qrElement.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
    console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');

    await this.window.getByRole('button', { name: 'Close' }).click();
    await this.window.getByText('查看原文').click();
    await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
    await this.window.getByRole('button', { name: '原文 文本文档' }).click();
    await this.window.getByRole('button', { name: '音频 音频文档' }).click();
    await this.window.getByRole('button', { name: '确认下载' }).click();
    // const qrElementDoc = this.window.locator('img'); // 根据实际选择器调整
    const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img')
    // await this.window.pause();
    // 截取该元素的截图并获取二进制数据
    const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
    console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  }




  async startmeetingFive() {
    await this.menuSetting.click();
    await this.window.getByRole('button', { name: '保存设置' }).click();
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    // 3. 等待抽屉根容器稳定可见
    await this.window.locator('video').click();

    // 3. 等待抽屉的结束按钮可见并点击
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-select').click();

    // 立刻使用键盘操作（即使下拉框很快关闭，这些按键也会在短暂出现期间生效）
    await this.window.keyboard.press('ArrowDown'); // 打开下拉并聚焦第一个选项
    await this.window.keyboard.press('ArrowDown');   
      await this.window.keyboard.press('ArrowDown'); 
            await this.window.keyboard.press('ArrowDown'); 

    await this.window.keyboard.press('Enter');   

    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.waitForTimeout(30000);
    await this.window.getByRole('button', { name: '确认总结' }).click();

    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 1800000 });
    // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
    await this.window.getByText('南大').first().click();

    await this.window.locator('.anticon.anticon-download > svg').first().click();

    const qrElement = this.window.locator('img'); // 根据实际选择器调整

    // 截取该元素的截图并获取二进制数据
    const screenshot = await qrElement.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
    console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');

    await this.window.getByRole('button', { name: 'Close' }).click();
    await this.window.getByText('查看原文').click();
    await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
    await this.window.getByRole('button', { name: '原文 文本文档' }).click();
    await this.window.getByRole('button', { name: '音频 音频文档' }).click();
    await this.window.getByRole('button', { name: '确认下载' }).click();
    // const qrElementDoc = this.window.locator('img'); // 根据实际选择器调整
    const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img')
    // await this.window.pause();
    // 截取该元素的截图并获取二进制数据
    const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
    console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  }




  async startmeetingSix() {
    await this.menuSetting.click();
    await this.window.getByRole('button', { name: '保存设置' }).click();
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    // 3. 等待抽屉根容器稳定可见
    await this.window.locator('video').click();

    // 3. 等待抽屉的结束按钮可见并点击
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-select').click();

    // 立刻使用键盘操作（即使下拉框很快关闭，这些按键也会在短暂出现期间生效）
    await this.window.keyboard.press('ArrowDown'); // 打开下拉并聚焦第一个选项
    await this.window.keyboard.press('ArrowDown');   
      await this.window.keyboard.press('ArrowDown'); 
            await this.window.keyboard.press('ArrowDown'); 
                        await this.window.keyboard.press('ArrowDown'); 

    await this.window.keyboard.press('Enter');   

    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.waitForTimeout(30000);
    await this.window.getByRole('button', { name: '确认总结' }).click();

    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 1800000 });
    // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
    await this.window.getByText('交大').first().click();

    await this.window.locator('.anticon.anticon-download > svg').first().click();

    const qrElement = this.window.locator('img'); // 根据实际选择器调整

    // 截取该元素的截图并获取二进制数据
    const screenshot = await qrElement.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
    console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');

    await this.window.getByRole('button', { name: 'Close' }).click();
    await this.window.getByText('查看原文').click();
    await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
    await this.window.getByRole('button', { name: '原文 文本文档' }).click();
    await this.window.getByRole('button', { name: '音频 音频文档' }).click();
    await this.window.getByRole('button', { name: '确认下载' }).click();
    // const qrElementDoc = this.window.locator('img'); // 根据实际选择器调整
    const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img')
    // await this.window.pause();
    // 截取该元素的截图并获取二进制数据
    const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
    console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  }


    async startmeetingSeven() {
    await this.menuSetting.click();
    await this.window.getByRole('button', { name: '保存设置' }).click();
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    // 3. 等待抽屉根容器稳定可见
    await this.window.locator('video').click();

    // 3. 等待抽屉的结束按钮可见并点击
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-select').click();

    // 立刻使用键盘操作（即使下拉框很快关闭，这些按键也会在短暂出现期间生效）
    await this.window.keyboard.press('ArrowDown'); // 打开下拉并聚焦第一个选项
    await this.window.keyboard.press('ArrowDown');   
      await this.window.keyboard.press('ArrowDown'); 
          await this.window.keyboard.press('ArrowDown');   
      await this.window.keyboard.press('ArrowDown'); 
            await this.window.keyboard.press('ArrowDown'); 
    await this.window.keyboard.press('Enter');   

    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.waitForTimeout(30000);
    await this.window.getByRole('button', { name: '确认总结' }).click();

    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 1800000 });
    // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
    await this.window.getByText('中欧').first().click();

    await this.window.locator('.anticon.anticon-download > svg').first().click();

    const qrElement = this.window.locator('img'); // 根据实际选择器调整

    // 截取该元素的截图并获取二进制数据
    const screenshot = await qrElement.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
    console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');

    await this.window.getByRole('button', { name: 'Close' }).click();
    await this.window.getByText('查看原文').click();
    await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
    await this.window.getByRole('button', { name: '原文 文本文档' }).click();
    await this.window.getByRole('button', { name: '音频 音频文档' }).click();
    await this.window.getByRole('button', { name: '确认下载' }).click();
    // const qrElementDoc = this.window.locator('img'); // 根据实际选择器调整
    const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img')
    // await this.window.pause();
    // 截取该元素的截图并获取二进制数据
    const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
    console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  }



  async startmeetingEight() {
    await this.menuSetting.click();
    await this.window.getByRole('button', { name: '保存设置' }).click();
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    // 3. 等待抽屉根容器稳定可见
    await this.window.locator('video').click();

    // 3. 等待抽屉的结束按钮可见并点击
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-select').click();

    // 立刻使用键盘操作（即使下拉框很快关闭，这些按键也会在短暂出现期间生效）
    await this.window.keyboard.press('ArrowDown'); // 打开下拉并聚焦第一个选项
    await this.window.keyboard.press('ArrowDown');   
      await this.window.keyboard.press('ArrowDown'); 
          await this.window.keyboard.press('ArrowDown');   
      await this.window.keyboard.press('ArrowDown'); 
      await this.window.keyboard.press('ArrowDown'); 
          await this.window.keyboard.press('ArrowDown');   
    await this.window.keyboard.press('Enter');   

    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.waitForTimeout(30000);
    await this.window.getByRole('button', { name: '确认总结' }).click();

    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 1800000 });
    // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
    await this.window.getByText('浙大医学院').first().click();

    await this.window.locator('.anticon.anticon-download > svg').first().click();

    const qrElement = this.window.locator('img'); // 根据实际选择器调整

    // 截取该元素的截图并获取二进制数据
    const screenshot = await qrElement.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
    console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');

    await this.window.getByRole('button', { name: 'Close' }).click();
    await this.window.getByText('查看原文').click();
    await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
    await this.window.getByRole('button', { name: '原文 文本文档' }).click();
    await this.window.getByRole('button', { name: '音频 音频文档' }).click();
    await this.window.getByRole('button', { name: '确认下载' }).click();
    // const qrElementDoc = this.window.locator('img'); // 根据实际选择器调整
    const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img')
    // await this.window.pause();
    // 截取该元素的截图并获取二进制数据
    const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
    console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  }


 async startmeetingLocal() {
    await this.menuSetting.click();
    await this.window.getByRole('radio', { name: 'LOCAL' }).check();
    await this.window.getByRole('button', { name: '保存设置' }).click();
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    // 3. 等待抽屉根容器稳定可见
    await this.window.locator('video').click();

    // 3. 等待抽屉的结束按钮可见并点击
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-select').click();

    // 立刻使用键盘操作（即使下拉框很快关闭，这些按键也会在短暂出现期间生效）
    // await this.window.keyboard.press('ArrowDown'); // 打开下拉并聚焦第一个选项
    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.waitForTimeout(30000);
    await this.window.getByRole('button', { name: '确认总结' }).click();

    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 1800000 });
    // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
    await this.window.getByText('通用').first().click();

    await this.window.locator('.anticon.anticon-download > svg').first().click();

    const qrElement = this.window.locator('img'); // 根据实际选择器调整

    // 截取该元素的截图并获取二进制数据
    const screenshot = await qrElement.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
    console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');

    await this.window.getByRole('button', { name: 'Close' }).click();
    await this.window.getByText('查看原文').click();
    await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
    await this.window.getByRole('button', { name: '原文 文本文档' }).click();
    await this.window.getByRole('button', { name: '音频 音频文档' }).click();
    await this.window.getByRole('button', { name: '确认下载' }).click();
    // const qrElementDoc = this.window.locator('img'); // 根据实际选择器调整
    const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img')
    // await this.window.pause();
    // 截取该元素的截图并获取二进制数据
    const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
    console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  }





  async expectSaveSuccess() {
    await expect(this.successMessage).toBeVisible({ timeout: 5000 });
  }
}


module.exports = TemplateSettingsPage;
