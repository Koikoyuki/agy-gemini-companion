---
name: whale-cat-companion
description: 配置与控制 Whale & Cat Companion（DeepSeek 小鲸鱼 + Gemini 紫色猫猫 + 自动适配 Claude Studio 小螃蟹）一体化独立插件：开关小鲸鱼/猫猫显示、开关自由拖动（含小螃蟹）、开关启动入场动画、开关右下角二段/三段模式切换条（左🐱原生黑 / 中🦀Claude Studio / 右🐳原生白）、重播动画或查看配置状态。当用户说「关闭/显示小鲸鱼」「关闭/显示猫猫」「切换浅色/深色/美化动画」「查看小鲸鱼猫猫插件配置」时触发。
---

# Whale & Cat Companion 控制指南

`agy-whale-cat-companion` 是一体化、零依赖的 Antigravity 像素宠物与多模式切换动画插件（完全取代原 `agy-gemini-companion`，可脱离 Claude Studio 独立运行，检测到 Claude Studio 时自动解锁小螃蟹全部功能）：

- **无 Claude Studio（独立运行，二段切换条）**：
  - 桌面宠物：**DeepSeek 方形小鲸鱼**（纯平 `#4D6BFE`，`32×24px`，在输入框水平面游泳、拍尾喷水）+ **Gemini 紫色异瞳猫猫**（支持自由拖动、蹦跳回位、打盹伸懒腰、玩笔记本炸毛）。
  - 右下角隐藏胶囊切换条（**左 → 右**）：`[ 🐱 AGY 原生黑 ｜ 🐳 AGY 原生白 ]`。
  - 切换 🐱 原生黑 → **猫猫五幕拆家紫色代码动画**（紫色铺满全屏时小鲸鱼潜入水下，动画结束后从水面钻出）；
  - 切换 🐳 原生白 → **小鲸鱼五幕蓝白海洋代码动画**（跃入水平面炸开代码浪花 → 水下方块阴影绕窗游动两圈半平滑上浮 → 开心跃出/落回蓝白代码海洋 → 倒放代码雨带随机水滴拖尾滴落揭幕）。
- **已安装 Claude Studio（自动解锁，三段切换条）**：
  - 桌面宠物三宠同台：**🐳 小鲸鱼（左） — 🐱 紫色猫猫（中） — 🦀 Claude 小螃蟹（右）**，并自动为小螃蟹挂载自由拖动与趴低疾冲回位！
  - 右下角隐藏胶囊切换条（**左 → 中 → 右**，两端与二段模式完全一致）：`[ 🐱 AGY 原生黑 ｜ 🦀 Claude Studio 美化包 ｜ 🐳 AGY 原生白 ]`。
  - 切换 🐱 原生黑 → 关闭 Claude Studio 样式层 + 切换原生深色（播放**猫猫五幕拆家动画**，小鲸鱼同步潜入并在结束后钻出水面）；
  - 切换 🦀 Claude Studio → 开启 Claude Studio 样式层（播放内置**小螃蟹六幕白色代码敲屏动画**，小鲸鱼同步惊跳被震落水下并在结束后钻出水面）；
  - 切换 🐳 原生白 → 关闭 Claude Studio 样式层 + 切换原生浅色（播放**小鲸鱼五幕蓝白海洋代码动画**，第一幕浪花同步把猫猫和小螃蟹拍入水下）。
- **单一选项条保护**：若旧版 `agy-gemini-companion` 尚未关闭，会自动隐藏重复猫猫与选项条避免双条重叠；关闭 `agy-gemini-companion` 后即自动由本插件完整接管。

## 配置项

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `showWhale` | `boolean` | `true` | 是否显示在水平面游泳的 DeepSeek 像素小鲸鱼 |
| `showCat` | `boolean` | `true` | 是否显示 Gemini 紫色像素猫猫 |
| `enableDrag` | `boolean` | `true` | 是否允许自由拖动小鲸鱼、猫猫及（有 CS 时的）小螃蟹 |
| `enableIntro` | `boolean` | `true` | 首次打开窗口时是否播放启动入场动画（有 CS 播小螃蟹六幕 / 独立播小鲸鱼五幕） |
| `enableThemeSwitch` | `boolean` | `true` | 是否显示右下角隐藏模式切换条（二段 `🐱｜🐳` / 有 CS 三段 `🐱｜🦀｜🐳`） |

## 1. 界面内快捷控制

- **右键点击小鲸鱼、猫猫或小螃蟹**，或按快捷键 **`Alt+Shift+W`**（未装旧猫猫插件时也兼容 `Alt+Shift+G`），弹出「🐳 Whale & Cat」快捷设置面板；
- 鼠标移至窗口**右下角**会滑出隐藏模式切换条，支持**直接点击目标图标**或**左右滑动**切换。

## 2. 配置文件路径（持久化 + 热重载）

按以下优先级读取：
1. 环境变量 `AGY_WHALE_CAT_CONFIG`
2. 插件数据目录 `${AGY_WHALE_CAT_PLUGIN_DATA}/config.json`
3. 插件根目录 `~/.gemini/config/plugins/agy-whale-cat-companion/config.json`

## 3. 命令行与排障

- 单次注入当前窗口：`npm run inject`
- 常驻监听新窗口与热重载：`npm run watch`
- 彻底卸载页面注入与守护进程：`npm run remove`
- 运行自动化单元测试：`npm test`
