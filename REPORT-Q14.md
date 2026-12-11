# Q14 迭代报告 · Cinderline / The Black Beacon

**Q14 游戏、README 与截图版本** `11fca31b691c8d207bb3a157b73a1cb7407bfef3`。本报告单独提交，以便记录游戏快照的完整 SHA。两份提交均沿用 Q10 的仓库提交身份 `Cinderline Contributors`，通过单次 Git 命令指定。

**对比基线** `c6ecfc4`，即包含 Q10 验收报告的迭代前 HEAD。双击 [game/index.html](game/index.html) 或 [out/game/index.html](out/game/index.html) 可离线开局。

## 官方要求复核

2026-12-12 经 `http://127.0.0.1:7890` 对公开 requirements 执行 GET。与保存的 Q10 响应逐项比较，交付字段、截止时间、盲评轮次、README 徽章模板和规则哈希均一致。截止仍为 **2026-12-13 00:00 CST（UTC+8）**，对应 `2026-12-12T16:00:00.000Z`。[官方 requirements](https://make.fun/api/competitions/best-roguelike-deckbuilder-game-20261211-1600/requirements)

交付仍为 `program/v1`。Node 22 入口 `main.ts` 写出静态 `game/`、3–4 张浏览器实拍和官方构建器生成的 `dossier.json`。官方 kit 确认截图长边最多 1280 像素、短边至少 480 像素、单张最多 256 KiB，按文件名排序的首张为封面。仓库中的构建器与 kit 副本字节一致。README 保留公开比赛徽章，仓库身份相关的排名、奖金和推荐字段保留官方模板占位符。[官方 kit](https://make.fun/c/best-roguelike-deckbuilder-game-20261211-1600/kit)

公开接口正常返回。未遇验证码、风控或登录失效。操作止于本地开发、构建和提交记录，未支付报名费、未正式提交、未推送、未注册账号。

## 内部评分差距与取舍

先通读 Q10 游戏源码和 [REPORT.md](REPORT.md)，并重跑首版桌面与手机通关。以下顺序按规则中的完整性、构筑深度、操作感和画面可辨识度，以及本轮开发与回归成本估计。

| 优先级 | 差距 | 本轮取舍 |
| --- | --- | --- |
| 1 | 卡牌构筑与协同。Mark 是首版唯一主要连锁，弃用的能量当回合归零。 | 加入可跨回合储存的 Pressure，提供攻击和防御两种消耗牌。 |
| 2 | 视觉密度与辨识度。战斗信息齐全，协同是否就绪需要自己计算。 | 首屏展示压力表，手牌直接标出可触发的 Pressure 或 Mark 强化。 |
| 3 | 敌人与 Boss 的机制差异。首版 Boss 半血主要是换攻击序列和数值。 | 新增预告明确的 Jam，使半血机制会改变储压和出牌时机。 |
| 4 | 事件与遗物类系统。精英奖励与整备存在，但缺少长期构筑方向。 | 首战后用一次永久部件选择建立路线差异，沿用既有补给和整备站。 |
| 5 | 操作反馈与动画音效。首版已有伤害浮字，连锁和跨回合资源变化难追踪。 | 增加储压、耗压、部件触发、Jam 浮字与合成音效；修复数字键出牌后空格可能触发原焦点按钮的问题。 |
| 6 | 新手引导。已有战地指南，新增资源需要在第一次交互前可读。 | 更新指南和战斗内的储压提示，暂缓分步教程。 |
| 7 | 移动布局。首版已能触屏通关，新增提示和 Boss 意图需要验证尺寸。 | 调整压力表、部件和意图的位置，保留三列手牌与现有触屏流程。 |

范围集中在一个完整的 Pressure 循环及其部件、Boss 反制和反馈。事件池、更多遗物、其他敌人机制重做和全新动画系统暂缓。

## 与首版的差异

- **Pressure** 每战从 0 开始，上限 4。回合结束时最多将 2 点剩余能量存成 Pressure，Stoke 额外提供 1。Steam Lance 进入初始牌组，进入奖励池的 Relief Valve 为防守构筑提供同一资源的另一种花法。两牌在 Pressure 足够时自动花 2 点，分别额外造成 6 伤害和获得 8 格挡。
- **部件** 在 Switchyard 战后的选卡结束后安装。Economizer 将回合末储压上限提高至 3。Signal Dynamo 每回合首次消耗 Mark 时生成 1 Pressure。部件随整局保留，并显示在战斗区和结算中。
- **Black Beacon** 半血后以 Jam 取代狂暴攻击循环中的 Overload。Jam 在回合末储压后最多放掉 2 Pressure，即使伤害全部被格挡也会生效。紫色电弧、意图牌、浮字、日志与音效对应实际机制。
- **首屏和交互** 仍直达 Switchyard，显示敌我血量、意图、路线和完整五张起手牌。新图形由本地 Canvas 绘制，新增仪表、连锁就绪标记和说明。开局到胜负结算沿用六区段路线。

核心文件使用原生补丁工具分轮编辑。第一轮实现和展示基础 Pressure，桌面与 390 像素触屏都实际验证了储压、上限和 Steam Lance 的伤害。之后接入部件及 Jam，再根据整局回归和截图调整键盘焦点、意图牌位置与取景。

## 截图清单

均为 Chromium 离线运行的直接 JPEG 截图。桌面使用种子 16，触屏使用种子 42。

| 文件 | 尺寸 | 字节 | 游戏状态 |
| --- | --- | ---: | --- |
| [01-switchyard-desktop.jpg](screenshots/01-switchyard-desktop.jpg) | 1280 × 800 | 183,513 | 封面，首屏完整战斗、五张起手牌、敌方意图和路线 |
| [02-module-workshop.jpg](screenshots/02-module-workshop.jpg) | 1280 × 800 | 105,216 | 首战后选择可安装的永久部件 |
| [03-crucible-desktop.jpg](screenshots/03-crucible-desktop.jpg) | 1280 × 800 | 191,415 | 精英战、已安装 Signal Dynamo、Steam Lance 强化就绪 |
| [04-beacon-jam-mobile.jpg](screenshots/04-beacon-jam-mobile.jpg) | 480 × 1160 | 131,934 | 触屏 Boss 决战、Economizer、手牌、狂暴 Jam 及完整路线 |

## 实测结果

| 检查 | 结果 |
| --- | --- |
| 桌面 Chromium 1280 × 800 | 种子 16，混合鼠标与数字键，实际 UI 走完 Switchyard → Live Wires → The Kiln → Relay Vault → Crucible → Black Beacon。Signal Dynamo 触发 6 次，Relief Valve 强化 3 次。胜利剩余 49 HP，出牌 84 张。 |
| 触屏 Chromium 480 × 1160 | 种子 42，触屏点击走完 Switchyard → Fuse Shed → Ash Silo → Service Bay → Broken Viaduct → Black Beacon。完成 Refit，验证 Economizer 一次储存 3 Pressure、Boss 实际抽走 Pressure 及 Relief Valve 强化。胜利剩余 18 HP，出牌 43 张。 |
| 败北与操作 | 390 × 844 触屏连续结束回合导致败北，三条路线均验证同种子重开及部件重置。桌面验证 Field guide、牌库、地图快捷键、数字键、空格和音频开关。两种手机宽度均无横向溢出。 |
| 规则边界 | 直接验证满 Pressure、Relief Valve 强化及未强化、Dynamo 每回合上限、Boss 半血阈值、全部格挡时 Jam 仍然生效、无效部件和旅行、跳过奖励后的精英能量增益及 Service Bay Repair。 |
| 离线与截图 | 源码和 `out/game/index.html` 分别走完同一套真实浏览器 UI 流程。两次均记录 0 页面异常、0 控制台错误、0 网络请求。四张截图重新捕获后逐字节一致。 |
| 输出与 dossier | 用 Node 22.24.0 从 Git 归档的只读文件构建到两个空目录。两次输出的 dossier 与 `out/dossier.json` 及官方构建器重算结果逐字节一致。四张 JPEG 和静态游戏文件均与源码副本一致。 |

[Dossier](out/dossier.json) 共 **891,423 字节**，SHA-256 为 `f47a1ab89b1fbd86c7739bf170d10d2b6566fdf25b036b9561d52efa689b3f35`。内部排序与本地回归结果不代表平台盲评成绩。
