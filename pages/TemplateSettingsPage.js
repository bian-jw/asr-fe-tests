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



  async startmeetingFirst() {
    await this.menuSetting.click();
    await this.window.getByRole('button', { name: '保存设置' }).click();
    // 判断声画融合按钮是否已打开，如果没打开则点击打开
    // const switchElement = this.window.getByRole('switch');
    // const isChecked = await switchElement.isChecked();
    // if (!isChecked) {
    //   await switchElement.click();
    // }

    // 初始化累积ASR文本的数组
    let accumulatedAsrTexts = [];

    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    // 3. 等待抽屉根容器稳定可见
    await this.window.locator('video').click();

    // 启动ASR持续监听（持续监听方案），确保不遗漏持续输出的内容
    await this.startAsrMonitoringSimple(accumulatedAsrTexts);

    // 3. 等待抽屉的结束按钮可见并点击
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-select').click();

    // 使用键盘操作选择"通用会议"（第4个选项）
    await this.window.keyboard.press('ArrowDown'); // 第1个选项：声画融合
    await this.window.keyboard.press('ArrowDown'); // 第2个选项：培训授课
    await this.window.keyboard.press('ArrowDown'); // 第3个选项：研讨会议
    await this.window.keyboard.press('ArrowDown'); // 第4个选项：通用会议
    await this.window.keyboard.press('Enter');      // 确认选择

    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.waitForTimeout(30000);

    // 停止ASR监听（持续监听方案）
    await this.stopAsrMonitoringSimple(accumulatedAsrTexts);

    // 逐条打印收集到的所有ASR文本
    console.log(`========== 完整会议ASR内容（持续监听方案） ==========`);
    console.log('收集到的文本数量:', accumulatedAsrTexts.length);
    accumulatedAsrTexts.forEach((text, index) => {
      console.log(`[${index}]: ${text}`);
    });
    console.log(`====================================`);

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

    // 关闭"手机扫码下载资源"弹窗，避免影响后续用例
    await this.window.getByRole('button', { name: 'Close' }).click();
  }


  async startmeetingSecond() {
    await this.menuSetting.click();
    await this.window.getByRole('button', { name: '保存设置' }).click();
    // 判断声画融合按钮是否已打开，如果没打开则点击打开
    // const switchElement = this.window.getByRole('switch');
    // const isChecked = await switchElement.isChecked();
    // if (!isChecked) {
    //   await switchElement.click();
    // }

    // 初始化累积ASR文本的数组
    let accumulatedAsrTexts = [];

    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    // 3. 等待抽屉根容器稳定可见
    await this.window.locator('video').click();

    // 启动ASR持续监听（持续监听方案），确保不遗漏持续输出的内容
    await this.startAsrMonitoringSimple(accumulatedAsrTexts);

    // 3. 等待抽屉的结束按钮可见并点击
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-select').click();
    await this.window.keyboard.press('ArrowDown'); // 第1个选项：声画融合
    await this.window.keyboard.press('ArrowDown'); // 第2个选项：培训授课
    await this.window.keyboard.press('ArrowDown'); // 第3个选项：研讨会议
    // await this.window.keyboard.press('ArrowDown'); // 第4个选项：通用会议
    await this.window.keyboard.press('Enter');      // 确认选择

    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.waitForTimeout(30000);

    // 停止ASR监听（持续监听方案）
    await this.stopAsrMonitoringSimple(accumulatedAsrTexts);

    // 逐条打印收集到的所有ASR文本
    console.log(`========== 完整会议ASR内容（持续监听方案） ==========`);
    console.log('收集到的文本数量:', accumulatedAsrTexts.length);
    accumulatedAsrTexts.forEach((text, index) => {
      console.log(`[${index}]: ${text}`);
    });
    console.log(`====================================`);

    await this.window.getByRole('button', { name: '确认总结' }).click();

    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 1800000 });
    // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
    await this.window.getByText('研讨').first().click();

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

    // 关闭"手机扫码下载资源"弹窗，避免影响后续用例
    await this.window.getByRole('button', { name: 'Close' }).click();
  }



  async startmeetingThird() {
    await this.menuSetting.click({ force: true });
    await this.window.waitForTimeout(1000);
    await this.window.getByRole('button', { name: '保存设置' }).click();
    // 判断声画融合按钮是否已打开，如果没打开则点击打开
    const switchElement = this.window.getByRole('switch');
    try {
      await switchElement.waitFor({ state: 'visible', timeout: 5000 });
      const isChecked = await switchElement.isChecked();
      if (!isChecked) {
        await switchElement.click();
      }
    } catch (e) {
      // 如果 switch 不存在或不可见，跳过此步骤
      console.log('声画融合开关未找到或不可见，跳过');
    }
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    // 3. 等待抽屉根容器稳定可见
    await this.window.locator('video').click();

    // 3. 等待抽屉的结束按钮可见并点击
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();
    await this.window.getByRole('button', { name: '总 结' }).click();

    // 点击 Select 容器打开下拉框
    await this.window.locator('.ant-select').click();
    await this.window.locator('.ant-select').click();

    // 使用键盘操作选择"研讨会议"（第3个选项）
    await this.window.keyboard.press('ArrowDown'); // 第1个选项：声画融合
    // await this.window.keyboard.press('ArrowDown'); // 第2个选项：培训授课
    // await this.window.keyboard.press('ArrowDown'); // 第3个选项：研讨会议

    await this.window.keyboard.press('Enter');      // 确认选择
    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.waitForTimeout(30000);
    await this.window.getByRole('button', { name: '确认总结' }).click();

    // await this.window.pause();
    //^重新总结$ 意思是以重新开头总结结尾
    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 1800000 });
    // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
    await this.window.getByText('声画融合').first().click();

    await this.window.locator('.anticon.anticon-download > svg').first().click();

    // await this.window.pause();

    // const Jimp = require('jimp');
    // const jsQR = require('jsqr');
    // 弹窗提前显示，但二维码是异步渲染的，需要等二维码元素真正出现
    const dialog = this.window.getByRole('dialog', { name: '手机扫码下载纪要' });
    await dialog.waitFor({ state: 'visible', timeout: 15000 });

    // 用 JS evaluate 等待弹窗内出现可见的 canvas 或 img（二维码）
    // 排除隐藏的会议截图 img（offsetParent === null 或尺寸为 0 的）
    await this.window.waitForFunction(() => {
      const dialogs = document.querySelectorAll('[role="dialog"]');
      for (const d of dialogs) {
        // 检查可见的 canvas
        const canvas = d.querySelector('canvas');
        if (canvas && canvas.offsetWidth > 10 && canvas.offsetHeight > 10) return true;
        // 检查可见的 img（排除隐藏的会议截图）
        const imgs = d.querySelectorAll('img');
        for (const img of imgs) {
          if (img.offsetWidth > 10 && img.offsetHeight > 10 && img.offsetParent !== null) return true;
        }
      }
      return false;
    }, { timeout: 30000 });

    // 截图弹窗内可见的二维码元素
    const screenshot = await this.window.evaluate(() => {
      const dialogs = document.querySelectorAll('[role="dialog"]');
      for (const d of dialogs) {
        const canvas = d.querySelector('canvas');
        if (canvas && canvas.offsetWidth > 10 && canvas.offsetHeight > 10) {
          const rect = canvas.getBoundingClientRect();
          return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, type: 'canvas' };
        }
        const imgs = d.querySelectorAll('img');
        for (const img of imgs) {
          if (img.offsetWidth > 10 && img.offsetHeight > 10 && img.offsetParent !== null) {
            const rect = img.getBoundingClientRect();
            return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, type: 'img' };
          }
        }
      }
      return null;
    });

    if (screenshot) {
      const fs = require('fs');
      const buf = await this.window.screenshot({
        type: 'png',
        clip: { x: screenshot.x, y: screenshot.y, width: screenshot.width, height: screenshot.height }
      });
      fs.writeFileSync('test-results/qr-debug.png', buf);
    }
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
    // 弹窗提前显示，但二维码是异步渲染的，需要等二维码元素真正出现
    const dialogDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' });
    await dialogDoc.waitFor({ state: 'visible', timeout: 15000 });

    // 用 JS evaluate 等待弹窗内出现可见的 canvas 或 img（二维码）
    await this.window.waitForFunction(() => {
      const dialogs = document.querySelectorAll('[role="dialog"]');
      for (const d of dialogs) {
        const canvas = d.querySelector('canvas');
        if (canvas && canvas.offsetWidth > 10 && canvas.offsetHeight > 10) return true;
        const imgs = d.querySelectorAll('img');
        for (const img of imgs) {
          if (img.offsetWidth > 10 && img.offsetHeight > 10 && img.offsetParent !== null) return true;
        }
      }
      return false;
    }, { timeout: 30000 });

    // 截图弹窗内可见的二维码元素
    const screenshotDoc = await this.window.evaluate(() => {
      const dialogs = document.querySelectorAll('[role="dialog"]');
      for (const d of dialogs) {
        const canvas = d.querySelector('canvas');
        if (canvas && canvas.offsetWidth > 10 && canvas.offsetHeight > 10) {
          const rect = canvas.getBoundingClientRect();
          return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
        }
        const imgs = d.querySelectorAll('img');
        for (const img of imgs) {
          if (img.offsetWidth > 10 && img.offsetHeight > 10 && img.offsetParent !== null) {
            const rect = img.getBoundingClientRect();
            return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
          }
        }
      }
      return null;
    });

    // await this.window.pause();
    if (screenshotDoc) {
      const fs = require('fs');
      const buf = await this.window.screenshot({
        type: 'png',
        clip: { x: screenshotDoc.x, y: screenshotDoc.y, width: screenshotDoc.width, height: screenshotDoc.height }
      });
      fs.writeFileSync('test-results/qrDoc-debug.png', buf);
    }
    console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  }




  async startmeetingForth() {
    await this.menuSetting.click();
    await this.window.getByRole('button', { name: '保存设置' }).click();
    // 判断声画融合按钮是否已打开，如果没打开则点击打开
    const switchElement = this.window.getByRole('switch');
    const isChecked = await switchElement.isChecked();
    if (!isChecked) {
      await switchElement.click();
    }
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
    await this.window.getByText('声画融合').first().click();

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
    // 判断声画融合按钮是否已打开，如果没打开则点击打开
    const switchElement = this.window.getByRole('switch');
    const isChecked = await switchElement.isChecked();
    if (!isChecked) {
      await switchElement.click();
    }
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
    // 判断声画融合按钮是否已打开，如果没打开则点击打开
    const switchElement = this.window.getByRole('switch');
    const isChecked = await switchElement.isChecked();
    if (!isChecked) {
      await switchElement.click();
    }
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
    // 判断声画融合按钮是否已打开，如果没打开则点击打开
    const switchElement = this.window.getByRole('switch');
    const isChecked = await switchElement.isChecked();
    if (!isChecked) {
      await switchElement.click();
    }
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
    // 判断声画融合按钮是否已打开，如果没打开则点击打开
    const switchElement = this.window.getByRole('switch');
    const isChecked = await switchElement.isChecked();
    if (!isChecked) {
      await switchElement.click();
    }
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
    await this.window.getByText('yingwen通用	').first().click();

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

  async deleteFirstMeetingRecord() {
    await this.window.getByRole('menuitem', { name: 'history 总结' }).click();
    // 1. 定位第一个会议卡片，点击其删除按钮
    const firstCard = this.window.locator('.ant-card').first();
    const deleteButton = firstCard.getByRole('button', { name: 'delete' });
    await deleteButton.click();

    // 2. 等待二次确认弹窗出现，点击确认删除按钮
    await this.window.getByRole('button', { name: '确认删除' }).click();

    // 3. 断言该会议卡片已从页面列表中消失
    // await firstCard.waitFor({ state: 'hidden', timeout: 10000 });

    // 4. 断言提示："记录已删除"
    const successMessage = this.window.getByText('记录已删除');
    await expect(successMessage).toBeVisible({ timeout: 5000 });
  }



  async testNetworkReconnect() {
    // 初始化累积ASR文本的数组
    let accumulatedAsrTexts = [];

    // ========== 第一次断网重连 ==========
    //     const video = this.window.getByRole('img', { name: 'Conference background' });
    // await video.waitFor({ state: 'hidden', timeout: 60000 });
    await this.menuSetting.click({ force: true });

    // 1. 点击开始会议
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();

    // 1.5. 点击video元素，确保会议界面完全展开
    await this.window.locator('video').waitFor({ state: 'visible', timeout: 10000 });
    // 等待一段时间让视频流加载
    await this.window.waitForTimeout(10000);
    // 使用 force 点击，避免被"未收到视频流"提示拦截
    await this.window.locator('video').click({ force: true });

    // 启动ASR持续监听（持续监听方案），确保不遗漏持续输出的内容
    await this.startAsrMonitoringSimple(accumulatedAsrTexts);

    // 2. 等待10秒
    await this.window.waitForTimeout(10000);

    // 3. 断开无线网
    await this.executeShellCommand('nmcli radio wifi off');

    // 4. 等待 '结束-网络连接异常' 弹窗出现
    const networkErrorDialog = this.window.getByRole('dialog', { name: '结束-网络连接异常' });
    await networkErrorDialog.waitFor({ state: 'visible', timeout: 30000 });

    // 5. 等待3秒
    await this.window.waitForTimeout(3000);

    // 6. 连接无线网
    await this.executeShellCommand('nmcli radio wifi on');

    // 7. 等待无线网真正连上（等待网络恢复）
    await this.window.waitForTimeout(10000);

    // 8. 点击 '重新连接' 按钮
    await this.window.getByRole('button', { name: '重新连接' }).click();

    // 9. 等待 '网络重连成功' 提示
    const successMessage = this.window.getByText('网络重连成功');
    await successMessage.waitFor({ state: 'visible', timeout: 30000 });

    // 10. 断言 '网络重连成功' 可见
    await expect(successMessage).toBeVisible();

    // 11. 验证ASR正常输出（第一次）
    await this.verifyAsrOutput();

    // ========== 第二次断网重连 ==========
    // 12. 等待5秒后再次断网
    await this.window.waitForTimeout(5000);

    // 13. 再次断开无线网
    await this.executeShellCommand('nmcli radio wifi off');

    // 14. 等待 '结束-网络连接异常' 弹窗出现
    const networkErrorDialog2 = this.window.getByRole('dialog', { name: '结束-网络连接异常' });
    await networkErrorDialog2.waitFor({ state: 'visible', timeout: 50000 });

    // 15. 等待超过15秒（模拟长时间断网）
    await this.window.waitForTimeout(16000);

    // 16. 连接无线网
    await this.executeShellCommand('nmcli radio wifi on');

    // 17. 等待无线网真正连上（等待网络恢复）
    await this.window.waitForTimeout(10000);

    // 18. 点击 '重新连接' 按钮
    await this.window.getByRole('button', { name: '重新连接' }).click();

    // 19. 等待 '网络重连成功' 提示
    const successMessage2 = this.window.getByText('网络重连成功');
    await successMessage2.waitFor({ state: 'visible', timeout: 30000 });

    // 20. 断言 '网络重连成功' 可见
    await expect(successMessage2).toBeVisible();

    // 21. 验证ASR正常输出（第二次）
    await this.verifyAsrOutput();

    // ========== 总结会议纪要 ==========
    // 22. 点击结束按钮
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();

    // 23. 点击总结按钮
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-select').click();
    // await this.window.locator('.ant-select').click();

    // 使用键盘操作选择"研讨会议"（第3个选项）
    // await this.window.keyboard.press('ArrowDown'); // 第1个选项：声画融合
    // await this.window.keyboard.press('ArrowDown'); // 第2个选项：培训授课
    // await this.window.keyboard.press('ArrowDown'); // 第3个选项：研讨会议
    // await this.window.keyboard.press('ArrowDown'); // 第3个选项：通用会议

    await this.window.keyboard.press('Enter');      // 确认选择
    // 24. 勾选协议
    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();

    // 停止ASR监听（持续监听方案）
    await this.stopAsrMonitoringSimple(accumulatedAsrTexts);

    // 逐条打印收集到的所有ASR文本
    console.log(`========== 完整会议ASR内容（持续监听方案） ==========`);
    console.log('收集到的文本数量:', accumulatedAsrTexts.length);
    accumulatedAsrTexts.forEach((text, index) => {
      console.log(`[${index}]: ${text}`);
    });
    console.log(`====================================`);

    // 25. 点击确认总结
    await this.window.getByRole('button', { name: '确认总结' }).click();

    // 26. 等待总结完成
    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 7200000 });

  //   // 27. 选择模板（通用）
  //   await this.window.getByText('声画').first().click();

  //   // 28. 下载二维码
  //   await this.window.locator('.anticon.anticon-download > svg').first().click();

  //   // 29. 验证二维码出现
  //   const dialog = this.window.getByRole('dialog', { name: '手机扫码下载纪要' });
  //   await dialog.waitFor({ state: 'visible', timeout: 15000 });

  //   // 用 JS evaluate 等待弹窗内出现可见的 canvas 或 img（二维码）
  //   await this.window.waitForFunction(() => {
  //     const dialogs = document.querySelectorAll('[role="dialog"]');
  //     for (const d of dialogs) {
  //       const canvas = d.querySelector('canvas');
  //       if (canvas && canvas.offsetWidth > 10 && canvas.offsetHeight > 10) return true;
  //       const imgs = d.querySelectorAll('img');
  //       for (const img of imgs) {
  //         if (img.offsetWidth > 10 && img.offsetHeight > 10 && img.offsetParent !== null) return true;
  //       }
  //     }
  //     return false;
  //   }, { timeout: 30000 });

  //   console.log('会议总结二维码已生成');
  }



  async testNetworkReconnectFailure() {
    //     const video = this.window.getByRole('img', { name: 'Conference background' });
    // await video.waitFor({ state: 'hidden', timeout: 60000 });
    await this.menuSetting.click({ force: true });
    // 1. 点击开始会议
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    // await this.window.locator('video').waitFor({ state: 'visible', timeout: 10000 });
    // 2. 等待10秒
    await this.window.waitForTimeout(10000);

    // 3. 断开无线网
    await this.executeShellCommand('nmcli radio wifi off');

    // 4. 等待 '结束-网络连接异常' 弹窗出现
    const networkErrorDialog = this.window.getByRole('dialog', { name: '结束-网络连接异常' });
    await networkErrorDialog.waitFor({ state: 'visible', timeout: 40000 });

    // 等待3秒
    await this.window.waitForTimeout(3000);

    // 5. 点击 '重新连接' 按钮
    await this.window.getByRole('button', { name: '重新连接' }).click();

    // 7. 等待并断言 '网络重连失败'
    const failMessage = this.window.getByText('网络重连失败');
    await failMessage.waitFor({ state: 'visible', timeout: 60000 });
    await expect(failMessage).toBeVisible();

    // 7. 点击总结-我已阅读-确认总结
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-drawer-mask').click();
    await this.window.locator('.ant-select').click();
    
    // 使用键盘操作选择"声画融合"（第1个选项）
    // 不按 ArrowDown，直接按 Enter 选择第1个选项：声画融合
    await this.window.keyboard.press('Enter');      // 确认选择
    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.locator('.ant-drawer-mask').click();
    await this.window.getByRole('button', { name: '确认总结' }).click();

    // 8. 等待会议总结卡片从总结中消失，出现 'warning 总结失败'
    const summaryFailHeading = this.window.getByRole('heading', { name: 'warning 总结失败' });
    await summaryFailHeading.waitFor({ state: 'visible', timeout: 60000 });
    await expect(summaryFailHeading).toBeVisible();

    // 9. 打开无线网络，等待网络真的连上
    await this.executeShellCommand('nmcli radio wifi on');
    await this.window.waitForTimeout(10000);

    // 10. 点击 '重新总结' 按钮
    await this.window.getByRole('button', { name: '重新总结' }).first().click();

    // 11. 点击 '确 认' 按钮
    await this.window.getByRole('button', { name: '确 认' }).click();

    // 12. 等待总结完成
    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 12000000 });

    // // 13. 选择模板（通用）
    // await this.window.getByText('声画').first().click();

    // // 14. 下载二维码
    // await this.window.locator('.anticon.anticon-download > svg').first().click();

    // // 15. 截取二维码并保存
    // const qrElement = this.window.getByRole('dialog', { name: '手机扫码下载纪要' }).locator('img');
    // const screenshot = await qrElement.screenshot({ type: 'png' });
    // require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
    // console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');

    // // 16. 关闭弹窗
    // await this.window.getByRole('button', { name: 'Close' }).click();

    // // 17. 查看原文
    // await this.window.getByText('查看原文').click();
    // await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
    // await this.window.getByRole('button', { name: '原文 文本文档' }).click();
    // await this.window.getByRole('button', { name: '音频 音频文档' }).click();
    // await this.window.getByRole('button', { name: '确认下载' }).click();

    // // 18. 截取原文二维码并保存
    // const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img');
    // const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
    // require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
    // console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  }

  async verifyAsrOutput() {
    // 验证ASR文本元素不为空（实时识别的文字）
    // 使用 .first() 避免严格模式冲突
    const asrText = this.window.getByText(/.+/).first();
    await asrText.waitFor({ state: 'visible', timeout: 10000 });
    const textContent = await asrText.textContent();
    expect(textContent).toBeTruthy();
  }

  async collectAllAsrText() {
    // 收集并打印所有匹配的ASR文本元素
    const asrTexts = this.window.getByText(/.+/);
    const count = await asrTexts.count();
    let fullText = '';
    for (let i = 0; i < count; i++) {
      const text = await asrTexts.nth(i).textContent();
      fullText += text + ' ';
    }
    console.log(`完整ASR内容: ${fullText.trim()}`);
    return fullText.trim();
  }

  async startAsrMonitoring(accumulatedTexts) {
    let lastText = '';
    let pendingText = '';

    // 每500ms收集一次ASR文本，只收集第一行字幕（中文原文）
    this.asrMonitorInterval = setInterval(async () => {
      try {
        // 只获取第一个 primary-sub 元素（第一行字幕，中文原文）
        const firstSub = this.window.locator('.primary-sub').first();
        const spans = await firstSub.locator('span').allTextContents();
        const currentText = spans.join('').trim();

        if (currentText && currentText.length > 0) {
          // 检测句子切换：新文本比旧文本短很多，且内容完全不同
          const isSentenceSwitch = currentText.length < lastText.length * 0.5 &&
            !currentText.includes(lastText.slice(0, 10));

          if (isSentenceSwitch && pendingText) {
            // 前一句已结束，收集
            console.log(`[句子切换检测] 检测到句子切换！`);
            console.log(`  - 旧文本: "${pendingText}" (长度: ${pendingText.length})`);
            console.log(`  - 新文本: "${currentText}" (长度: ${currentText.length})`);
            console.log(`  - 已收集句子数: ${accumulatedTexts.length + 1}`);
            accumulatedTexts.push(pendingText);
            pendingText = '';
          }

          // 更新pendingText为当前最新状态
          pendingText = currentText;
          lastText = currentText;
        } else if (pendingText) {
          // 字幕被清空，收集上一条句子
          accumulatedTexts.push(pendingText);
          pendingText = '';
          lastText = '';
        }
      } catch (e) {
        // 忽略错误
      }
    }, 500);
  }

  async stopAsrMonitoring(accumulatedTexts) {
    if (this.asrMonitorInterval) {
      clearInterval(this.asrMonitorInterval);
      this.asrMonitorInterval = null;
    }

    // 合并并去重所有收集的句子
    if (accumulatedTexts.length > 0) {
      const mergedText = this.mergeAndDeduplicate(accumulatedTexts);
      accumulatedTexts.length = 0;
      accumulatedTexts.push(mergedText);
    }
  }

  mergeAndDeduplicate(texts) {
    if (texts.length === 0) return '';
    if (texts.length === 1) return texts[0];

    let result = texts[0];
    for (let i = 1; i < texts.length; i++) {
      const prev = result;
      const current = texts[i];

      // 查找最长公共后缀/前缀
      let maxOverlap = 0;
      for (let len = Math.min(prev.length, current.length); len > 0; len--) {
        if (prev.slice(-len) === current.slice(0, len)) {
          maxOverlap = len;
          break;
        }
      }

      // 只添加不重复的部分
      result += current.slice(maxOverlap);
    }
    return result;
  }

  // 新增：持续监听方案 - 每1秒收集一次完整的第一行字幕
  async startAsrMonitoringSimple(accumulatedTexts) {
    // 每1秒收集一次ASR文本，只收集第一行字幕（中文原文）
    this.asrMonitorIntervalSimple = setInterval(async () => {
      try {
        const firstSub = this.window.locator('.primary-sub').first();
        const spans = await firstSub.locator('span').allTextContents();
        const lineText = spans.join('').trim();

        if (lineText && !accumulatedTexts.includes(lineText)) {
          accumulatedTexts.push(lineText);
        }
      } catch (e) {
        // 忽略错误
      }
    }, 1000);
  }

  // 新增：停止持续监听方案
  async stopAsrMonitoringSimple(accumulatedTexts) {
    if (this.asrMonitorIntervalSimple) {
      clearInterval(this.asrMonitorIntervalSimple);
      this.asrMonitorIntervalSimple = null;
    }
  }

  async collectAndAccumulateAsrText(accumulatedTexts) {
    // 收集当前所有匹配的ASR文本元素并累积到数组中
    // 使用 allTextContents() 一次性获取所有文本，避免元素在遍历过程中被更新或删除
    const texts = await this.window.getByText(/.+/).allTextContents();
    for (const text of texts) {
      if (text && text.trim()) {
        accumulatedTexts.push(text.trim());
      }
    }
    return accumulatedTexts;
  }

  filterAsrText(text) {
    // 需要过滤的UI文本列表（固定文本）
    const textsToRemove = [
      '未收到视频流', '结 束', '字幕设置', '声纹设置', '语音控制', '智能问答',
      '开启字幕模式', '第一字幕', '中文', '日语', '英语', '韩语', '法语', '俄语', '德语',
      '关闭', '发言人匹配阈值', '阈值越高，发言人身份识别更加精准，但更容易拒认发言人名称。',
      '阈值越低，越容易匹配到发言人名称，但更容易匹配不相关名称。', '结束',
      '未经过您的授权，确认结束后，本次记录将自动删除。', '总 结', '结束并删除', '取 消',
      '网络重连成功', '总结', '请选择总结类型：',
      '中欧', '系统会应用总结模板进行内容总结', '确认总结', '取消总结', '用户协议',
      '南大', '浙大医学院', '交大', '交大安泰通用',
      '交大安泰研讨', 'yingwen通用', 'yingwen研讨', '声画融合',
      '教具识别', '第二字幕', '未经过您的授权，确认后，本次记录将自动删除。', '并删除',
      '请选择类型：', '系统会应用模板进行内容', '确认', '取消',
      '安泰通用', '安泰研讨', '培训授课', '研讨会议', '通用会议'
    ];

    // 使用正则表达式一次性过滤所有文本，提高效率
    const escapedTexts = textsToRemove.map(text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    // 添加 app- 开头的动态ID匹配（匹配所有 app- 后跟字母数字的组合）
    escapedTexts.push('app-[A-Za-z0-9]+');
    const pattern = new RegExp(escapedTexts.join('|'), 'g');
    let filteredText = text.replace(pattern, '');

    // 清理多余空格
    return filteredText.replace(/\s+/g, ' ').trim();
  }

  async executeShellCommand(command) {
    const { exec } = require('child_process');
    return new Promise((resolve, reject) => {
      exec(command, (error, stdout, stderr) => {
        if (error) {
          console.warn(`⚠️ 命令执行警告: ${error.message}`);
        }
        resolve({ stdout, stderr });
      });
    });
  }

  async testLocalMeetingNoNetworkError() {
    // 步骤1: 导航到设置页面，选择LOCAL模式，保存设置
    await this.menuSetting.click();
    await this.window.getByRole('radio', { name: 'LOCAL' }).check();
    await this.window.getByRole('button', { name: '保存设置' }).click();

    // 步骤2: 点击开始会议，等待video元素可见
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
    await this.window.locator('video').waitFor({ state: 'visible', timeout: 10000 });
    await this.window.locator('video').click();

    // 步骤3: 等待10秒
    await this.window.waitForTimeout(10000);

    // 步骤4: 断开无线网
    await this.executeShellCommand('nmcli radio wifi off');

    // 步骤5: 等待一段时间（30秒），验证不会出现网络连接异常弹窗
    await this.window.waitForTimeout(30000);

    // 步骤6: 断言"结束-网络连接异常"弹窗不出现
    const networkErrorDialog = this.window.getByRole('dialog', { name: '结束-网络连接异常' });
    await expect(networkErrorDialog).not.toBeVisible({ timeout: 5000 });

    // 步骤7: 点击结束按钮
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();

    // 步骤8: 点击总结按钮
    await this.window.getByRole('button', { name: '总 结' }).click();
    // await this.window.locator('.ant-drawer-mask').click();
    await this.window.locator('.ant-select').click();
    await this.window.keyboard.press('ArrowDown');
    await this.window.keyboard.press('Enter');
    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    // await this.window.locator('.ant-drawer-mask').click();
    await this.window.getByRole('button', { name: '确认总结' }).click();

    // 步骤9: 等待会议总结卡片出现"warning 总结失败"
    const summaryFailHeading = this.window.getByRole('heading', { name: 'warning 总结失败' });
    await summaryFailHeading.waitFor({ state: 'visible', timeout: 60000 });
    await expect(summaryFailHeading).toBeVisible();

    // 步骤10: 打开无线网络，等待网络真的连上
    await this.executeShellCommand('nmcli radio wifi on');
    await this.window.waitForTimeout(10000);

    // 步骤11: 点击"重新总结"按钮
    await this.window.getByRole('button', { name: '重新总结' }).first().click();

    // 步骤12: 点击"确 认"按钮
    await this.window.getByRole('button', { name: '确 认' }).click();

    // 步骤13: 等待总结完成
    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    await head.waitFor({ state: 'hidden', timeout: 1800000 });

    // 步骤14: 选择模板（通用）
    await this.window.getByText('通用').first().click();

    // 步骤15: 下载二维码
    await this.window.locator('.anticon.anticon-download > svg').first().click();

    // 步骤16: 截取二维码并保存
    const qrElement = this.window.locator('img');
    const screenshot = await qrElement.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
    console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');

    // 步骤17: 关闭弹窗
    await this.window.getByRole('button', { name: 'Close' }).click();

    // 步骤18: 查看原文
    await this.window.getByText('查看原文').click();
    await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
    await this.window.getByRole('button', { name: '原文 文本文档' }).click();
    await this.window.getByRole('button', { name: '音频 音频文档' }).click();
    await this.window.getByRole('button', { name: '确认下载' }).click();

    // 步骤19: 截取原文二维码并保存
    const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img');
    const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
    require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
    console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  }

  /**
   * 测试总结页面断网场景：
   * 1. 导航到总结页面
   * 2. 点击第一个卡片的重新总结按钮
   * 3. 点击确认按钮
   * 4. 断开无线网
   * 5. 智能等待第一个卡片出现"总结中"状态
   * 6. 每两秒刷新一次页面，直到出现"总结失败"
   */
  async testSummaryNetworkFailure() {
    // 1. 导航到总结页面
    await this.navigate();
    await this.window.getByRole('menuitem', { name: 'history 总结' }).click();
    // 2. 点击第一个卡片的重新总结按钮
    await this.window.getByRole('button', { name: '重新总结' }).first().click();

    // 3. 点击确认按钮
    await this.window.getByRole('button', { name: '确 认' }).click();

    // 4. 断开无线网
    await this.executeShellCommand('nmcli radio wifi off');

    // 5. 智能等待第一个卡片出现"总结中"状态
    const summarizingHeading = this.window.getByRole('heading', { name: '总结中' });
    await summarizingHeading.waitFor({ state: 'visible', timeout: 30000 });

    // 6. 每两秒刷新一次页面，直到出现"总结失败"
    await this.refreshUntilSummaryFail();
  }

  /**
   * 辅助方法：每两秒刷新一次页面，直到出现"总结失败"状态
   */
  async refreshUntilSummaryFail() {
    const maxAttempts = 60; // 最多尝试60次（约2分钟）
    const refreshInterval = 2000; // 每2秒刷新一次

    for (let i = 0; i < maxAttempts; i++) {
      // 检查是否出现"总结失败"
      const summaryFailHeading = this.window.getByRole('heading', { name: 'warning 总结失败' });
      const isVisible = await summaryFailHeading.isVisible().catch(() => false);

      if (isVisible) {
        await expect(summaryFailHeading).toBeVisible();
        return;
      }

      // 刷新页面
      await this.window.reload();

      // 等待2秒
      await this.window.waitForTimeout(refreshInterval);
    }

    // 如果超过最大尝试次数仍未出现"总结失败"，最后一次检查
    const summaryFailHeading = this.window.getByRole('heading', { name: 'warning 总结失败' });
    await summaryFailHeading.waitFor({ state: 'visible', timeout: 120000 });
    await expect(summaryFailHeading).toBeVisible();
  }

  /**
   * 测试网络波动下重新总结是否成功：
   * 1. 导航到总结页面
   * 2. 点击第一个卡片的重新总结按钮
   * 3. 点击确认按钮
   * 4. 等待"总结中"状态出现（确认总结请求已发送）
   * 5. 模拟网络波动：断开无线网
   * 6. 等待一段时间（模拟网络波动）
   * 7. 恢复网络
   * 8. 等待网络恢复
   * 9. 智能等待出现"总结成功"
   */
  async testSummaryNetworkReconnectSuccess() {
    // 1. 导航到总结页面
    await this.navigate();
    await this.window.getByRole('menuitem', { name: 'history 总结' }).click();

    // 2. 点击第一个卡片的重新总结按钮
    await this.window.getByRole('button', { name: '重新总结' }).first().click();

    // 3. 点击确认按钮
    await this.window.getByRole('button', { name: '确 认' }).click();

    // 4. 等待"总结中"状态出现（确认总结请求已发送）
    const summarizingHeading = this.window.getByRole('heading', { name: '总结中' });
    await summarizingHeading.waitFor({ state: 'visible', timeout: 30000 });

    // 5. 模拟网络波动：断开无线网
    await this.executeShellCommand('nmcli radio wifi off');

    // 6. 等待一段时间（模拟网络波动）
    await this.window.waitForTimeout(5000);

    // 7. 恢复网络
    await this.executeShellCommand('nmcli radio wifi on');

    // 8. 等待网络恢复
    await this.window.waitForTimeout(5000);

    // 9. 智能等待出现"总结成功"（等待总结完成）
    await summarizingHeading.waitFor({ state: 'hidden', timeout: 7200000 });
  }


  async testMeetingNetworkFailureThenResummarize() {
    const video = this.window.getByRole('img', { name: 'Conference background' });
    await video.waitFor({ state: 'hidden', timeout: 60000 });
    // 1. 点击开始会议
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();

    // 2. 等待10秒
    await this.window.waitForTimeout(10000);

    await this.window.locator('video').click();

    // 7. 点击结束按钮
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();

    // 8. 点击总结按钮
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-select').click();
    await this.window.keyboard.press('ArrowDown');
    await this.window.keyboard.press('Enter');
    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.executeShellCommand('nmcli radio wifi off');
    await this.window.getByRole('button', { name: '确认总结' }).click();
    const head = this.window.getByRole('heading', { name: '总结中' });
    await head.waitFor({ state: 'visible', timeout: 15000 });
    // 9. 智能等待第一个卡片中的"总结中"消失
    const summarizingHeading = this.window.getByRole('heading', { name: '总结中' });
    await summarizingHeading.waitFor({ state: 'hidden', timeout: 60000 });

    // 然后智能等待出现 'warning 总结失败'（刷新页面）
    await this.refreshUntilSummaryFail();

    // 10. 打开无线网络，等待网络真的连上
    await this.executeShellCommand('nmcli radio wifi on');
    await this.window.waitForTimeout(10000);

    // 11. 点击 '重新总结' 按钮
    await this.window.getByRole('button', { name: '重新总结' }).first().click();

    // 12. 点击 '确 认' 按钮
    await this.window.getByRole('button', { name: '确 认' }).click();

    // 13. 智能等待第一个卡片出现进度条(0%)时断开无线网2秒
    const progressbar = this.window.getByRole('progressbar').locator('div').filter({ hasText: /0%/ });
    await progressbar.waitFor({ state: 'visible', timeout: 30000 });

    // 14. 断开无线网2秒
    await this.executeShellCommand('nmcli radio wifi off');
    await this.window.waitForTimeout(2000);
    await this.executeShellCommand('nmcli radio wifi on');

    const heads = this.window.getByRole('heading', { name: '总结中' });
    await heads.waitFor({ state: 'visible', timeout: 15000 });
    await heads.waitFor({ state: 'hidden', timeout: 7200000 });
  }




   async testMeetingNetworkbad() {
    // const video = this.window.getByRole('img', { name: 'Conference background' });
    // await video.waitFor({ state: 'visible', timeout: 60000 });
    // await video.waitFor({ state: 'hidden', timeout: 60000 });
    // 1. 点击开始会议
    await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();

    // 2. 等待10秒
    await this.window.waitForTimeout(10000);

    await this.window.locator('video').click();

    // 7. 点击结束按钮
    const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
    await endButton.waitFor({ state: 'visible', timeout: 10000 });
    await endButton.click();

    // 8. 点击总结按钮
    await this.window.getByRole('button', { name: '总 结' }).click();
    await this.window.locator('.ant-select').click();
    // 使用键盘操作选择"通用会议"（第4个选项）
    await this.window.keyboard.press('ArrowDown'); // 第1个选项：声画融合
    // await this.window.keyboard.press('ArrowDown'); // 第2个选项：培训授课
    // await this.window.keyboard.press('ArrowDown'); // 第3个选项：研讨会议
    // await this.window.keyboard.press('ArrowDown'); // 第4个选项：通用会议
    await this.window.keyboard.press('Enter');      // 确认选择
    await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
    await this.window.getByRole('button', { name: '确认总结' }).click();
        const progressbar = this.window.getByRole('progressbar').locator('div').filter({ hasText: /50%/ });
    await progressbar.waitFor({ state: 'visible', timeout: 30000 });
    await this.executeShellCommand('nmcli radio wifi off');
        await this.window.waitForTimeout(10000);
    await this.executeShellCommand('nmcli radio wifi on');
     const prog = this.window.getByRole('progressbar').locator('div').filter({ hasText: /75%/ });
    await prog.waitFor({ state: 'visible', timeout: 30000 });
    await this.executeShellCommand('nmcli radio wifi off');
     await this.window.waitForTimeout(10000);
    await this.executeShellCommand('nmcli radio wifi on');
    // 9. 智能等待第一个卡片中的"总结中"消失
    const summarizingHeading = this.window.getByRole('heading', { name: '总结中' });
    await summarizingHeading.waitFor({ state: 'hidden', timeout: 1200000 });

  //  await this.window.getByText('声画融合').first().click();
  //   await this.window.locator('.anticon.anticon-download > svg').first().click();
  //   const qrElement = this.window.locator('img'); // 根据实际选择器调整
  //   // 截取该元素的截图并获取二进制数据
  //   const screenshot = await qrElement.screenshot({ type: 'png' });
  //   require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
  //   console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');

  //   await this.window.getByRole('button', { name: 'Close' }).click();
  //   await this.window.getByText('查看原文').click();
  //   await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
  //   await this.window.getByRole('button', { name: '原文 文本文档' }).click();
  //   await this.window.getByRole('button', { name: '音频 音频文档' }).click();
  //   await this.window.getByRole('button', { name: '确认下载' }).click();
  //   // const qrElementDoc = this.window.locator('img'); // 根据实际选择器调整
  //   const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img')
  //   // await this.window.pause();
  //   // 截取该元素的截图并获取二进制数据
  //   const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
  //   require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
  //   console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  }

}


module.exports = TemplateSettingsPage;
