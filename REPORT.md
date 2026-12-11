# Q10 交付报告 · Cinderline / The Black Beacon

**游戏快照 commit** `425cf440a33b9339392f52dc25d534d53fe690ee`。该提交包含源码、截图、MIT 许可证、README 和官方 kit 的 dossier 构建器。本报告随下一份本地提交保存。

双击 [game/index.html](game/index.html) 可直接开局。运行 `node main.ts` 生成本地 `out/`。评审入口通过 `MAKEFUN_OUTPUT_DIR` 接收输出目录，写入 `game/`、`screenshots/` 和 `dossier.json`。

经 `http://127.0.0.1:7890` 获取 Q10 官方完整要求及 kit，并校对 program/v1 结构和截图限制。Q10 要求用于本地交付，正式入场的账号、付款、代码托管、签名和会话记录手续均留在本次操作范围之外。[官方要求](https://make.fun/api/competitions/best-roguelike-deckbuilder-game-20261211-1600/requirements) · [官方 kit](https://make.fun/c/best-roguelike-deckbuilder-game-20261211-1600/kit)

## 玩法

- 首屏进入 Switchyard 战斗，同时展示手牌、能量、抽牌和弃牌数量、双方血量、下一步敌方意图与路线图。
- 点击卡牌或按 **1–8** 出牌，按 **Space** 或点击 **End turn** 结束回合。可以先用 Signal Flare 标记，再用 Boiler Ram 消耗标记以增加伤害。用 Bulkhead 抵挡预告伤害，或用 Stoke 补抽牌和能量。
- 六个区段组成分支路线，包含普通战斗、补给、整备和精英战。胜利后可从三张卡中选择一张或跳过。精英战永久提高每回合能量，整备站允许修复车体或升级一张 Rail Spike。
- 终点 Black Beacon 在半血时切换攻击循环。击败 Boss 或车体归零都会进入结算，可开启新局或重玩该种子。Field guide 可在战斗期间随时打开。
- 美术由浏览器 Canvas 绘制，音效和配乐由 Web Audio 合成，默认静音。游戏从本地静态文件直接运行。

## 截图

四张均为 Chromium 直接输出的 JPEG，使用种子 42。封面按文件名排序位于第一张。

| 文件 | 像素 | 字节 | 内容 |
| --- | ---: | ---: | --- |
| [01-switchyard-desktop.jpg](screenshots/01-switchyard-desktop.jpg) | 1280 × 800 | 176,282 | 首屏战斗、双方血量、敌方意图、手牌和路线 |
| [02-elite-draft.jpg](screenshots/02-elite-draft.jpg) | 1280 × 800 | 100,718 | 击败 The Kiln 的精英后，三选一招募卡牌 |
| [03-branching-route.jpg](screenshots/03-branching-route.jpg) | 1280 × 800 | 95,751 | Switchyard 战后选择 Live Wires 或 Fuse Shed |
| [04-boss-mobile.jpg](screenshots/04-boss-mobile.jpg) | 480 × 1080 | 119,566 | 手机尺寸下的 Boss 战、已升级牌组与走过的路线 |

## 实测

| 检查 | 结果 |
| --- | --- |
| 桌面 Chromium，鼠标和键盘 | 规则、牌库、地图、音频开关、数字键出牌及空格结束回合均可用。双精英路线进入第六区并获胜，结算剩余 23 HP，累计出牌 59 张，基础能量从 3 升至 5。 |
| 手机 Chromium，模拟触屏 | 480 像素宽下走通补给和整备路线，完成 Refit 后击败 Boss，剩余 31 HP。390 像素宽下可走完败北流程。两种宽度均无横向溢出。 |
| 结算和边界 | 两条获胜路线均观测到半血狂暴。连续结束回合可触发败北，同种子重开恢复第一战。机制测试覆盖非法跳站、无效奖励选择、跳过精英卡牌后保留能量升级及整备修复。 |
| 离线和报错 | Chromium 从源码和 `out/` 的本地静态入口分别完成测试，记录到 0 条页面或控制台错误及 0 次 HTTP(S) 请求。从 `out/` 重新捕获的四张截图与正式截图逐字节一致。 |
| 输出完整性 | 使用 Node.js 22.24.0，通过 `MAKEFUN_OUTPUT_DIR` 从 Git 归档的只读文件分别写入两个空目录，两次在约 0.3 秒内完成。结果与本机 Node.js 24 生成的 `out/dossier.json` 逐字节一致。游戏、截图及官方 vendor 文件与源文件字节一致。 |
| Dossier | 官方构建器重算一致，720,715 字节。SHA-256 为 `f1cf8ed7e0e9dcfe8d93c38e7a33b85e8614785430370a38043fc45db7e308da`。 |

本地验证覆盖可玩性、输出结构与确定性。官方密封评分器只能在平台评审时运行。
