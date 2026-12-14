# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: startmeeting.test.js >> 重新总结听悟网络波动测试
- Location: startmeeting.test.js:195:1

# Error details

```
Error: locator.waitFor: Error: strict mode violation: getByRole('heading', { name: 'warning 总结失败' }) resolved to 2 elements:
    1) <h4>…</h4> aka getByRole('heading', { name: 'warning 总结失败' }).first()
    2) <h4>…</h4> aka getByRole('heading', { name: 'warning 总结失败' }).nth(1)

Call log:
  - waiting for getByRole('heading', { name: 'warning 总结失败' }) to be visible

```

# Test source

```ts
  1256 |     // 步骤10: 打开无线网络，等待网络真的连上
  1257 |     await this.executeShellCommand('nmcli radio wifi on');
  1258 |     await this.window.waitForTimeout(10000);
  1259 | 
  1260 |     // 步骤11: 点击"重新总结"按钮
  1261 |     await this.window.getByRole('button', { name: '重新总结' }).first().click();
  1262 | 
  1263 |     // 步骤12: 点击"确 认"按钮
  1264 |     await this.window.getByRole('button', { name: '确 认' }).click();
  1265 | 
  1266 |     // 步骤13: 等待总结完成
  1267 |     const head = this.window.getByRole('heading', { name: '总结中' });
  1268 |     await head.waitFor({ state: 'visible', timeout: 15000 });
  1269 |     await head.waitFor({ state: 'hidden', timeout: 1800000 });
  1270 | 
  1271 |     // 步骤14: 选择模板（通用）
  1272 |     await this.window.getByText('通用').first().click();
  1273 | 
  1274 |     // 步骤15: 下载二维码
  1275 |     await this.window.locator('.anticon.anticon-download > svg').first().click();
  1276 | 
  1277 |     // 步骤16: 截取二维码并保存
  1278 |     const qrElement = this.window.locator('img');
  1279 |     const screenshot = await qrElement.screenshot({ type: 'png' });
  1280 |     require('fs').writeFileSync('test-results/qr-debug.png', screenshot);
  1281 |     console.log('总结二维码截图已保存到 test-results/qr-debug.png,请检查');
  1282 | 
  1283 |     // 步骤17: 关闭弹窗
  1284 |     await this.window.getByRole('button', { name: 'Close' }).click();
  1285 | 
  1286 |     // 步骤18: 查看原文
  1287 |     await this.window.getByText('查看原文').click();
  1288 |     await this.window.locator('div:nth-child(2) > .page-container > div > div > div > .anticon > svg').click();
  1289 |     await this.window.getByRole('button', { name: '原文 文本文档' }).click();
  1290 |     await this.window.getByRole('button', { name: '音频 音频文档' }).click();
  1291 |     await this.window.getByRole('button', { name: '确认下载' }).click();
  1292 | 
  1293 |     // 步骤19: 截取原文二维码并保存
  1294 |     const qrElementDoc = this.window.getByRole('dialog', { name: '手机扫码下载资源' }).locator('img');
  1295 |     const screenshotDoc = await qrElementDoc.screenshot({ type: 'png' });
  1296 |     require('fs').writeFileSync('test-results/qrDoc-debug.png', screenshotDoc);
  1297 |     console.log('原文二维码截图已保存到 test-results/qrDoc-debug.png,请检查');
  1298 |   }
  1299 | 
  1300 |   /**
  1301 |    * 测试总结页面断网场景：
  1302 |    * 1. 导航到总结页面
  1303 |    * 2. 点击第一个卡片的重新总结按钮
  1304 |    * 3. 点击确认按钮
  1305 |    * 4. 断开无线网
  1306 |    * 5. 智能等待第一个卡片出现"总结中"状态
  1307 |    * 6. 每两秒刷新一次页面，直到出现"总结失败"
  1308 |    */
  1309 |   async testSummaryNetworkFailure() {
  1310 |     // 1. 导航到总结页面
  1311 |     await this.navigate();
  1312 |     await this.window.getByRole('menuitem', { name: 'history 总结' }).click();
  1313 |     // 2. 点击第一个卡片的重新总结按钮
  1314 |     await this.window.getByRole('button', { name: '重新总结' }).first().click();
  1315 | 
  1316 |     // 3. 点击确认按钮
  1317 |     await this.window.getByRole('button', { name: '确 认' }).click();
  1318 | 
  1319 |     // 4. 断开无线网
  1320 |     await this.executeShellCommand('nmcli radio wifi off');
  1321 | 
  1322 |     // 5. 智能等待第一个卡片出现"总结中"状态
  1323 |     const summarizingHeading = this.window.getByRole('heading', { name: '总结中' });
  1324 |     await summarizingHeading.waitFor({ state: 'visible', timeout: 30000 });
  1325 | 
  1326 |     // 6. 每两秒刷新一次页面，直到出现"总结失败"
  1327 |     await this.refreshUntilSummaryFail();
  1328 |   }
  1329 | 
  1330 |   /**
  1331 |    * 辅助方法：每两秒刷新一次页面，直到出现"总结失败"状态
  1332 |    */
  1333 |   async refreshUntilSummaryFail() {
  1334 |     const maxAttempts = 60; // 最多尝试60次（约2分钟）
  1335 |     const refreshInterval = 2000; // 每2秒刷新一次
  1336 | 
  1337 |     for (let i = 0; i < maxAttempts; i++) {
  1338 |       // 检查是否出现"总结失败"
  1339 |       const summaryFailHeading = this.window.getByRole('heading', { name: 'warning 总结失败' });
  1340 |       const isVisible = await summaryFailHeading.isVisible().catch(() => false);
  1341 | 
  1342 |       if (isVisible) {
  1343 |         await expect(summaryFailHeading).toBeVisible();
  1344 |         return;
  1345 |       }
  1346 | 
  1347 |       // 刷新页面
  1348 |       await this.window.reload();
  1349 | 
  1350 |       // 等待2秒
  1351 |       await this.window.waitForTimeout(refreshInterval);
  1352 |     }
  1353 | 
  1354 |     // 如果超过最大尝试次数仍未出现"总结失败"，最后一次检查
  1355 |     const summaryFailHeading = this.window.getByRole('heading', { name: 'warning 总结失败' });
> 1356 |     await summaryFailHeading.waitFor({ state: 'visible', timeout: 30000 });
       |                              ^ Error: locator.waitFor: Error: strict mode violation: getByRole('heading', { name: 'warning 总结失败' }) resolved to 2 elements:
  1357 |     await expect(summaryFailHeading).toBeVisible();
  1358 |   }
  1359 | 
  1360 |   /**
  1361 |    * 测试网络波动下重新总结是否成功：
  1362 |    * 1. 导航到总结页面
  1363 |    * 2. 点击第一个卡片的重新总结按钮
  1364 |    * 3. 点击确认按钮
  1365 |    * 4. 等待"总结中"状态出现（确认总结请求已发送）
  1366 |    * 5. 模拟网络波动：断开无线网
  1367 |    * 6. 等待一段时间（模拟网络波动）
  1368 |    * 7. 恢复网络
  1369 |    * 8. 等待网络恢复
  1370 |    * 9. 智能等待出现"总结成功"
  1371 |    */
  1372 |   async testSummaryNetworkReconnectSuccess() {
  1373 |     // 1. 导航到总结页面
  1374 |     await this.navigate();
  1375 |     await this.window.getByRole('menuitem', { name: 'history 总结' }).click();
  1376 | 
  1377 |     // 2. 点击第一个卡片的重新总结按钮
  1378 |     await this.window.getByRole('button', { name: '重新总结' }).first().click();
  1379 | 
  1380 |     // 3. 点击确认按钮
  1381 |     await this.window.getByRole('button', { name: '确 认' }).click();
  1382 | 
  1383 |     // 4. 等待"总结中"状态出现（确认总结请求已发送）
  1384 |     const summarizingHeading = this.window.getByRole('heading', { name: '总结中' });
  1385 |     await summarizingHeading.waitFor({ state: 'visible', timeout: 30000 });
  1386 | 
  1387 |     // 5. 模拟网络波动：断开无线网
  1388 |     await this.executeShellCommand('nmcli radio wifi off');
  1389 | 
  1390 |     // 6. 等待一段时间（模拟网络波动）
  1391 |     await this.window.waitForTimeout(5000);
  1392 | 
  1393 |     // 7. 恢复网络
  1394 |     await this.executeShellCommand('nmcli radio wifi on');
  1395 | 
  1396 |     // 8. 等待网络恢复
  1397 |     await this.window.waitForTimeout(5000);
  1398 | 
  1399 |     // 9. 智能等待出现"总结成功"（等待总结完成）
  1400 |     await summarizingHeading.waitFor({ state: 'hidden', timeout: 7200000 });
  1401 |   }
  1402 | 
  1403 | 
  1404 |   async testMeetingNetworkFailureThenResummarize() {
  1405 |     const video = this.window.getByRole('img', { name: 'Conference background' });
  1406 |     await video.waitFor({ state: 'hidden', timeout: 60000 });
  1407 |     // 1. 点击开始会议
  1408 |     await this.window.getByRole('menuitem', { name: 'video-camera 开始/结束' }).click();
  1409 | 
  1410 |     // 2. 等待10秒
  1411 |     await this.window.waitForTimeout(10000);
  1412 | 
  1413 |     await this.window.locator('video').click();
  1414 | 
  1415 |     // 7. 点击结束按钮
  1416 |     const endButton = this.window.getByRole('button', { name: 'stop 结 束' });
  1417 |     await endButton.waitFor({ state: 'visible', timeout: 10000 });
  1418 |     await endButton.click();
  1419 | 
  1420 |     // 8. 点击总结按钮
  1421 |     await this.window.getByRole('button', { name: '总 结' }).click();
  1422 |     await this.window.locator('.ant-select').click();
  1423 |     await this.window.keyboard.press('ArrowDown');
  1424 |     await this.window.keyboard.press('Enter');
  1425 |     await this.window.getByRole('checkbox', { name: '我已阅读并同意 用户协议，确认授权系统总结本次内容。' }).check();
  1426 |     await this.executeShellCommand('nmcli radio wifi off');
  1427 |     await this.window.getByRole('button', { name: '确认总结' }).click();
  1428 |     const head = this.window.getByRole('heading', { name: '总结中' });
  1429 |     await head.waitFor({ state: 'visible', timeout: 15000 });
  1430 |     // 9. 智能等待第一个卡片中的"总结中"消失
  1431 |     const summarizingHeading = this.window.getByRole('heading', { name: '总结中' });
  1432 |     await summarizingHeading.waitFor({ state: 'hidden', timeout: 60000 });
  1433 | 
  1434 |     // 然后智能等待出现 'warning 总结失败'（刷新页面）
  1435 |     await this.refreshUntilSummaryFail();
  1436 | 
  1437 |     // 10. 打开无线网络，等待网络真的连上
  1438 |     await this.executeShellCommand('nmcli radio wifi on');
  1439 |     await this.window.waitForTimeout(10000);
  1440 | 
  1441 |     // 11. 点击 '重新总结' 按钮
  1442 |     await this.window.getByRole('button', { name: '重新总结' }).first().click();
  1443 | 
  1444 |     // 12. 点击 '确 认' 按钮
  1445 |     await this.window.getByRole('button', { name: '确 认' }).click();
  1446 | 
  1447 |     // 13. 智能等待第一个卡片出现进度条(0%)时断开无线网2秒
  1448 |     const progressbar = this.window.getByRole('progressbar').locator('div').filter({ hasText: /0%/ });
  1449 |     await progressbar.waitFor({ state: 'visible', timeout: 30000 });
  1450 | 
  1451 |     // 14. 断开无线网2秒
  1452 |     await this.executeShellCommand('nmcli radio wifi off');
  1453 |     await this.window.waitForTimeout(2000);
  1454 |     await this.executeShellCommand('nmcli radio wifi on');
  1455 | 
  1456 |     const heads = this.window.getByRole('heading', { name: '总结中' });
```