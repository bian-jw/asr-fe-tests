# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: startmeeting.test.js >> 第二个模板开始会议
- Location: startmeeting.test.js:78:1

# Error details

```
TimeoutError: locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for getByText('研讨').first()

```

# Test source

```ts
  82  | 
  83  |     // 停止ASR监听（持续监听方案）
  84  |     await this.stopAsrMonitoringSimple(accumulatedAsrTexts);
  85  | 
  86  |     // 逐条打印收集到的所有ASR文本
  87  |     console.log(`========== 完整会议ASR内容（持续监听方案） ==========`);
  88  |     console.log('收集到的文本数量:', accumulatedAsrTexts.length);
  89  |     accumulatedAsrTexts.forEach((text, index) => {
  90  |       console.log(`[${index}]: ${text}`);
  91  |     });
  92  |     console.log(`====================================`);
  93  | 
  94  |     await this.window.getByRole('button', { name: '确认总结' }).click();
  95  | 
  96  |     const head = this.window.getByRole('heading', { name: '总结中' });
  97  |     await head.waitFor({ state: 'visible', timeout: 15000 });
  98  |     await head.waitFor({ state: 'hidden', timeout: 1800000 });
  99  |     // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
  100 |     await this.window.getByText('通用').first().click();
  101 | 
  102 |     await this.window.locator('.anticon.anticon-download > svg').first().click();
  103 | 
  104 |     const qrElement = this.window.locator('img'); // 根据实际选择器调整
  105 | 
  106 |     // 截取该元素的截图并获取二进制数据
  107 |     const screenshot = await qrElement.screenshot({ type: 'png' });
  108 |     require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
  109 |     console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');
  110 | 
  111 |     await this.window.getByRole('button', { name: 'Close' }).click();
  112 |     await this.window.getByText('查看原文').click();
  113 |     await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
  114 |     await this.window.getByRole('button', { name: '原文 文本文档' }).click();
  115 |     await this.window.getByRole('button', { name: '音频 音频文档' }).click();
  116 |     await this.window.getByRole('button', { name: '确认下载' }).click();
  117 |     // const qrElementDoc = this.window.locator('img'); // 根据实际选择器调整
  118 |     const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img')
  119 |     // await this.window.pause();
  120 |     // 截取该元素的截图并获取二进制数据
  121 |     const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
  122 |     require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
  123 |     console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  124 | 
  125 |     // 关闭"手机扫码下载资源"弹窗，避免影响后续用例
  126 |     await this.window.getByRole('button', { name: 'Close' }).click();
  127 |   }
  128 | 
  129 | 
  130 |   async startmeetingSecond() {
  131 |     await this.menuSetting.click();
  132 |     await this.window.getByRole('button', { name: '保存设置' }).click();
  133 |     // 判断声画融合按钮是否已打开，如果没打开则点击打开
  134 |     // const switchElement = this.window.getByRole('switch');
  135 |     // const isChecked = await switchElement.isChecked();
  136 |     // if (!isChecked) {
  137 |     //   await switchElement.click();
  138 |     // }
  139 | 
  140 |     // 初始化累积ASR文本的数组
  141 |     let accumulatedAsrTexts = [];
  142 | 
  143 |     await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
  144 |     // 3. 等待抽屉根容器稳定可见
  145 |     await this.window.locator('video').click();
  146 | 
  147 |     // 启动ASR持续监听（持续监听方案），确保不遗漏持续输出的内容
  148 |     await this.startAsrMonitoringSimple(accumulatedAsrTexts);
  149 | 
  150 |     // 3. 等待抽屉的结束按钮可见并点击
  151 |     const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
  152 |     await endButton.waitFor({ state: 'visible', timeout: 10000 });
  153 |     await endButton.click();
  154 |     await this.window.getByRole('button', { name: '总 结' }).click();
  155 |     await this.window.locator('.ant-select').click();
  156 |     await this.window.keyboard.press('ArrowDown'); // 第1个选项：声画融合
  157 |     await this.window.keyboard.press('ArrowDown'); // 第2个选项：培训授课
  158 |     await this.window.keyboard.press('ArrowDown'); // 第3个选项：研讨会议
  159 |     // await this.window.keyboard.press('ArrowDown'); // 第4个选项：通用会议
  160 |     await this.window.keyboard.press('Enter');      // 确认选择
  161 | 
  162 |     await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
  163 |     await this.window.waitForTimeout(30000);
  164 | 
  165 |     // 停止ASR监听（持续监听方案）
  166 |     await this.stopAsrMonitoringSimple(accumulatedAsrTexts);
  167 | 
  168 |     // 逐条打印收集到的所有ASR文本
  169 |     console.log(`========== 完整会议ASR内容（持续监听方案） ==========`);
  170 |     console.log('收集到的文本数量:', accumulatedAsrTexts.length);
  171 |     accumulatedAsrTexts.forEach((text, index) => {
  172 |       console.log(`[${index}]: ${text}`);
  173 |     });
  174 |     console.log(`====================================`);
  175 | 
  176 |     await this.window.getByRole('button', { name: '确认总结' }).click();
  177 | 
  178 |     const head = this.window.getByRole('heading', { name: '总结中' });
  179 |     await head.waitFor({ state: 'visible', timeout: 15000 });
  180 |     await head.waitFor({ state: 'hidden', timeout: 1800000 });
  181 |     // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
> 182 |     await this.window.getByText('研讨').first().click();
      |                                               ^ TimeoutError: locator.click: Timeout 30000ms exceeded.
  183 | 
  184 |     await this.window.locator('.anticon.anticon-download > svg').first().click();
  185 | 
  186 |     const qrElement = this.window.locator('img'); // 根据实际选择器调整
  187 | 
  188 |     // 截取该元素的截图并获取二进制数据
  189 |     const screenshot = await qrElement.screenshot({ type: 'png' });
  190 |     require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
  191 |     console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');
  192 | 
  193 |     await this.window.getByRole('button', { name: 'Close' }).click();
  194 |     await this.window.getByText('查看原文').click();
  195 |     await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
  196 |     await this.window.getByRole('button', { name: '原文 文本文档' }).click();
  197 |     await this.window.getByRole('button', { name: '音频 音频文档' }).click();
  198 |     await this.window.getByRole('button', { name: '确认下载' }).click();
  199 |     // const qrElementDoc = this.window.locator('img'); // 根据实际选择器调整
  200 |     const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img')
  201 |     // await this.window.pause();
  202 |     // 截取该元素的截图并获取二进制数据
  203 |     const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
  204 |     require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
  205 |     console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  206 | 
  207 |     // 关闭"手机扫码下载资源"弹窗，避免影响后续用例
  208 |     await this.window.getByRole('button', { name: 'Close' }).click();
  209 |   }
  210 | 
  211 | 
  212 | 
  213 |   async startmeetingThird() {
  214 |     await this.menuSetting.click({ force: true });
  215 |     await this.window.waitForTimeout(1000);
  216 |     await this.window.getByRole('button', { name: '保存设置' }).click();
  217 |     // 判断声画融合按钮是否已打开，如果没打开则点击打开
  218 |     const switchElement = this.window.getByRole('switch');
  219 |     try {
  220 |       await switchElement.waitFor({ state: 'visible', timeout: 5000 });
  221 |       const isChecked = await switchElement.isChecked();
  222 |       if (!isChecked) {
  223 |         await switchElement.click();
  224 |       }
  225 |     } catch (e) {
  226 |       // 如果 switch 不存在或不可见，跳过此步骤
  227 |       console.log('声画融合开关未找到或不可见，跳过');
  228 |     }
  229 |     await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
  230 |     // 3. 等待抽屉根容器稳定可见
  231 |     await this.window.locator('video').click();
  232 | 
  233 |     // 3. 等待抽屉的结束按钮可见并点击
  234 |     const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
  235 |     await endButton.waitFor({ state: 'visible', timeout: 10000 });
  236 |     await endButton.click();
  237 |     await this.window.getByRole('button', { name: '总 结' }).click();
  238 | 
  239 |     // 点击 Select 容器打开下拉框
  240 |     await this.window.locator('.ant-select').click();
  241 |     await this.window.locator('.ant-select').click();
  242 | 
  243 |     // 使用键盘操作选择"研讨会议"（第3个选项）
  244 |     await this.window.keyboard.press('ArrowDown'); // 第1个选项：声画融合
  245 |     // await this.window.keyboard.press('ArrowDown'); // 第2个选项：培训授课
  246 |     // await this.window.keyboard.press('ArrowDown'); // 第3个选项：研讨会议
  247 | 
  248 |     await this.window.keyboard.press('Enter');      // 确认选择
  249 |     await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
  250 |     await this.window.waitForTimeout(30000);
  251 |     await this.window.getByRole('button', { name: '确认总结' }).click();
  252 | 
  253 |     // await this.window.pause();
  254 |     //^重新总结$ 意思是以重新开头总结结尾
  255 |     const head = this.window.getByRole('heading', { name: '总结中' });
  256 |     await head.waitFor({ state: 'visible', timeout: 15000 });
  257 |     await head.waitFor({ state: 'hidden', timeout: 1800000 });
  258 |     // await this.window.locator('div').filter({ hasText: /重新总结/ }).nth(0).click();
  259 |     await this.window.getByText('声画融合').first().click();
  260 | 
  261 |     await this.window.locator('.anticon.anticon-download > svg').first().click();
  262 | 
  263 |     // await this.window.pause();
  264 | 
  265 |     // const Jimp = require('jimp');
  266 |     // const jsQR = require('jsqr');
  267 |     // 弹窗提前显示，但二维码是异步渲染的，需要等二维码元素真正出现
  268 |     const dialog = this.window.getByRole('dialog', { name: '手机扫码下载纪要' });
  269 |     await dialog.waitFor({ state: 'visible', timeout: 15000 });
  270 | 
  271 |     // 用 JS evaluate 等待弹窗内出现可见的 canvas 或 img（二维码）
  272 |     // 排除隐藏的会议截图 img（offsetParent === null 或尺寸为 0 的）
  273 |     await this.window.waitForFunction(() => {
  274 |       const dialogs = document.querySelectorAll('[role="dialog"]');
  275 |       for (const d of dialogs) {
  276 |         // 检查可见的 canvas
  277 |         const canvas = d.querySelector('canvas');
  278 |         if (canvas && canvas.offsetWidth > 10 && canvas.offsetHeight > 10) return true;
  279 |         // 检查可见的 img（排除隐藏的会议截图）
  280 |         const imgs = d.querySelectorAll('img');
  281 |         for (const img of imgs) {
  282 |           if (img.offsetWidth > 10 && img.offsetHeight > 10 && img.offsetParent !== null) return true;
```