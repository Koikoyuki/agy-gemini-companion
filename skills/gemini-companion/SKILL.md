---
name: gemini-companion
description: 配置与控制 Gemini Companion 插件（开关 Gemini 猫猫显示、开关猫猫与小螃蟹自由拖动、开关启动六幕入场动画、开关右下角样式切换与猫猫拆家动画、重播入场动画或触发猫猫醒来特效）。当用户说「关闭/显示猫猫」「关闭/开启拖动」「关闭/开启入场动画」「关闭/开启拆家动画」「关闭/开启样式切换」「重播入场动画」「看看猫猫配置」时触发。
---

# Gemini Companion 控制指南

`agy-gemini-companion` 是一个零依赖、可独立运行的 Antigravity 桌面像素伙伴与双向过渡动画插件，包含 4 个完全独立的开关：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `showCat` | `boolean` | `true` | 控制 Gemini 像素猫猫是否显示（同时决定入场动画是否播放第 6 幕猫猫探头登场） |
| `enableDrag` | `boolean` | `true` | 控制是否允许自由拖动 Gemini 猫猫（落地蹦蹦跳跳跑回）与原生 Clawd 小螃蟹（落地趴低疾冲跑回） |
| `enableIntro` | `boolean` | `true` | 控制首次加载窗口时是否播放六幕像素代码遮罩切换入场动画 |
| `enableStyleSwitch` | `boolean` | `true` | 控制右下角隐藏滑动开关（右滑橙螃蟹恢复美化包入场动画 ↔ 左滑紫猫猫播放拆家动画切回 AGY 默认样式，只切样式不关其他功能、双吉祥物均保留） |

## 1. 界面内快捷开关（推荐）

用户可以随时在 Antigravity 界面里直接开关，无需重启：
- **右键点击 Gemini 猫猫** 或 **右键点击 Clawd 小螃蟹**，弹出「✨ Gemini Companion」快捷设置面板；
- 或按下快捷键 **`Alt+Shift+G`** 打开/关闭快捷设置面板；
- 面板内支持一键切换 `showCat`、`enableDrag`、`enableIntro`、`enableStyleSwitch`，以及立即「重播入场」「拆家切回/装回美化」「伸懒腰」「电脑炸毛」；
- 开启 `enableStyleSwitch` 后，鼠标挪到窗口**右下角**会滑出隐藏开关（右=橙色小螃蟹 / 左=紫色猫猫）。

## 2. 通过配置文件修改（持久化 + 热同步）

插件的守护进程会监听配置文件改动并在所有打开的 Antigravity 窗口中实时热更新。

配置文件路径按优先级查找：
1. 环境变量 `AGY_GEMINI_COMPANION_CONFIG`（若已设置）
2. 插件数据目录 `${AGY_GEMINI_COMPANION_PLUGIN_DATA}/config.json`（通常在 `~/.gemini/config/plugin-data/agy-gemini-companion/config.json`）
3. 插件根目录 `~/.gemini/config/plugins/agy-gemini-companion/config.json`

示例内容：
```json
{
  "showCat": true,
  "enableDrag": true,
  "enableIntro": true,
  "enableStyleSwitch": true
}
```

修改后保存 JSON 即可在约 1 秒内热生效；也可以手动运行一次注入同步：
```bash
node src/inject.js
```

## 3. 命令行与排障

- 单次注入当前打开的 Antigravity 窗口：`npm run inject`
- 常驻监听新窗口与配置热重载：`npm run watch`
- 彻底清除页面注入与监听进程：`npm run remove`
- 运行自动化测试：`npm test`
