# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: startmeeting.test.js >> 第二个模板开始会议
- Location: startmeeting.test.js:35:1

# Error details

```
Error: page.waitForTimeout: Target page, context or browser has been closed
```

# Test source

```ts
  1   | // pges/TemplateSettingsPage.js
  2   | const { expect } = require('@playwright/test');
  3   | 
  4   | class TemplateSettingsPage {
  5   |   constructor(window) {
  6   |     this.window = window;
  7   |     // 核心元素定位器（集中管理）
  8   |     this.addButton = window.getByRole('button', { name: 'plus 添加' });
  9   |     this.templateNameInput = window.getByRole('textbox', { name: '* 模板名称' });
  10  |     this.apiKeyInput = window.getByRole('textbox', { name: '* API Key' });
  11  |     this.saveButton = window.getByRole('button', { name: '保 存' });
  12  |     this.successMessage = window.getByText('创建成功');
  13  |     this.menuSetting = window.getByRole('menuitem', { name: 'setting 设置' });
  14  |     this.templateSettingLink = window.getByText('模板设置');
  15  | 
  16  |   }
  17  | 
  18  |   async navigate() {
  19  |     await this.menuSetting.click();
  20  |     await this.templateSettingLink.click();
  21  |   }
  22  | 
  23  |   async addTemplate(name, apiKey) {
  24  |     await this.addButton.click();
  25  |     await this.templateNameInput.fill(name);
  26  |     await this.apiKeyInput.fill(apiKey);
  27  |     await this.saveButton.click();
  28  |   }
  29  |   async editTemplate(oldName, name) {
  30  |     // 1. 在模板列表中找到目标模板的编辑按钮（假设每行有个编辑图标）
  31  |     //  await this.window.pause();
  32  |     const row = this.window.getByRole('row', { name: oldName });
  33  |     await row.getByRole('button', { name: '编 辑' }).click();
  34  |     await this.templateNameInput.fill(name);
  35  |     await this.saveButton.click();
  36  |   }
  37  | 
  38  |   async deleteTemplate(name) {
  39  |     const row = this.window.getByRole('row', { name: name });
  40  |     await row.getByRole('button', { name: '删 除' }).click();
  41  |     await this.window.getByRole('tooltip').getByRole('button', { name: '删 除' }).click();
  42  |   }
  43  | 
  44  |   async startmeetingSecond() {
  45  |     await this.menuSetting.click();
  46  |     await this.window.getByRole('button', { name: '保存设置' }).click();
  47  |     await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
  48  |     // 3. 等待抽屉根容器稳定可见
  49  |     await this.window.locator('video').click();
  50  | 
  51  |     // 3. 等待抽屉的结束按钮可见并点击
  52  |     const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
  53  |     await endButton.waitFor({ state: 'visible', timeout: 10000 });
  54  |     await endButton.click();
  55  |     await this.window.getByRole('button', { name: '总 结' }).click();
  56  |     // await this.window.locator('span').filter({ hasText: '通用会议' }).nth(1).click();
  57  |     // 重新打开下拉框：再次点击 Select 控件（.ant-select-selector）
  58  |     // await this.window.locator('.ant-select').click();
  59  |     // await this.window.locator('div').filter({ hasText: /^研讨会议$/ }).nth(1).click();
  60  | 
  61  |     // 点击 Select 容器（下拉框会短暂出现）
  62  |     await this.window.locator('.ant-select').click();
  63  | 
  64  |     // 立刻使用键盘操作（即使下拉框很快关闭，这些按键也会在短暂出现期间生效）
  65  |     await this.window.keyboard.press('ArrowDown'); // 打开下拉并聚焦第一个选项
  66  |     await this.window.keyboard.press('ArrowUp'); 
  67  |     await this.window.keyboard.press('Enter');      // 选中
  68  |     // await this.window.locator('div').filter({ hasText: /^交大安泰研讨$/ }).first().click();
  69  |     await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
> 70  |     await this.window.waitForTimeout(30000);
      |                       ^ Error: page.waitForTimeout: Target page, context or browser has been closed
  71  |     await this.window.getByRole('button', { name: '确认总结' }).click();
  72  | 
  73  | 
  74  |     // await this.window.pause();
  75  |     //^重新总结$ 意思是以重新开头总结结尾
  76  |     const head = this.window.getByRole('heading', { name: '总结中' });
  77  |     await head.waitFor({ state: 'visible', timeout: 15000 });
  78  |     await head.waitFor({ state: 'hidden', timeout: 1800000 });
  79  |     // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
  80  |     await this.window.getByText('交大安泰研讨').first().click();
  81  | 
  82  |     await this.window.locator('.anticon.anticon-download > svg').first().click();
  83  | 
  84  |     // await this.window.pause();
  85  | 
  86  | 
  87  | 
  88  | 
  89  |     // const Jimp = require('jimp');
  90  |     // const jsQR = require('jsqr');
  91  | 
  92  |     // 定位二维码元素（假设是 <canvas> 或 <img>）
  93  |     const qrElement = this.window.locator('img'); // 根据实际选择器调整
  94  | 
  95  |     // 截取该元素的截图并获取二进制数据
  96  |     const screenshot = await qrElement.screenshot({ type: 'png' });
  97  |     require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
  98  |     console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');
  99  |     // // 用 Jimp 读取图像，提取像素数据
  100 |     // const image = await Jimp.read(screenshot);
  101 |     // const imageData = {
  102 |     //   data: new Uint8ClampedArray(image.bitmap.data),
  103 |     //   width: image.bitmap.width,
  104 |     //   height: image.bitmap.height
  105 |     // };
  106 |     // // 使用 jsQR 解码
  107 |     // const code = jsQR(imageData.data, imageData.width, imageData.height);
  108 |     // if (code) {
  109 |     //   console.log('二维码内容:', code.data);
  110 |     //   // 例如进行断言
  111 |     //   expect(code.data).toContain('时间');
  112 |     // } else {
  113 |     //   throw new Error('未识别到二维码');
  114 |     // }
  115 | 
  116 | 
  117 |     await this.window.getByRole('button', { name: 'Close' }).click();
  118 |     await this.window.getByText('查看原文').click();
  119 |     await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
  120 |     await this.window.getByRole('button', { name: '原文 文本文档' }).click();
  121 |     await this.window.getByRole('button', { name: '音频 音频文档' }).click();
  122 |     await this.window.getByRole('button', { name: '确认下载' }).click();
  123 |     // const qrElementDoc = this.window.locator('img'); // 根据实际选择器调整
  124 |     const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img')
  125 |     // await this.window.pause();
  126 |     // 截取该元素的截图并获取二进制数据
  127 |     const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
  128 |     require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
  129 |     console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  130 |   }
  131 | 
  132 | 
  133 | 
  134 | 
  135 |     async startmeetingFirst() {
  136 |     await this.menuSetting.click();
  137 |     await this.window.getByRole('button', { name: '保存设置' }).click();
  138 |     await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
  139 |     // 3. 等待抽屉根容器稳定可见
  140 |     await this.window.locator('video').click();
  141 | 
  142 |     // 3. 等待抽屉的结束按钮可见并点击
  143 |     const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
  144 |     await endButton.waitFor({ state: 'visible', timeout: 10000 });
  145 |     await endButton.click();
  146 |     await this.window.getByRole('button', { name: '总 结' }).click();
  147 |     await this.window.locator('.ant-select').click();
  148 | 
  149 |     // 立刻使用键盘操作（即使下拉框很快关闭，这些按键也会在短暂出现期间生效）
  150 |     // await this.window.keyboard.press('ArrowDown'); // 打开下拉并聚焦第一个选项
  151 |     await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
  152 |     await this.window.waitForTimeout(30000);
  153 |     await this.window.getByRole('button', { name: '确认总结' }).click();
  154 | 
  155 |     const head = this.window.getByRole('heading', { name: '总结中' });
  156 |     await head.waitFor({ state: 'visible', timeout: 15000 });
  157 |     await head.waitFor({ state: 'hidden', timeout: 1800000 });
  158 |     // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
  159 |     await this.window.getByText('通用').first().click();
  160 | 
  161 |     await this.window.locator('.anticon.anticon-download > svg').first().click();
  162 | 
  163 |     const qrElement = this.window.locator('img'); // 根据实际选择器调整
  164 | 
  165 |     // 截取该元素的截图并获取二进制数据
  166 |     const screenshot = await qrElement.screenshot({ type: 'png' });
  167 |     require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
  168 |     console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');
  169 | 
  170 |     await this.window.getByRole('button', { name: 'Close' }).click();
```