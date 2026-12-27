# Focus Grove · 长伴

**[Live demo · 在线体验](https://shengtenghou4-star.github.io/focus-grove/)** · [Download ZIP · 离线包](https://github.com/shengtenghou4-star/focus-grove/releases/download/v0.9.0-rc.1/focus-grove-0.9.0-rc.1.zip) · [Feedback](https://github.com/shengtenghou4-star/focus-grove/issues)

**Plan a focus session. Compare your estimate with the minutes you actually spent.** A small offline journal for reading, making and practice. No account, installation or API key required.

[Open the fictional example](https://shengtenghou4-star.github.io/focus-grove/#demo) · [Privacy and file format](PRIVACY.md) · MIT · 0.9.0-rc.1

## Try it in a minute

1. Open `index.html` locally. Choose **Example** to try fictional tasks. Return to **My tasks** to work in a separate session.
2. Add a 30-minute reading task. The name is optional. Start and pause the timer, or finish directly and enter 60 focused minutes. The timer is a prompt for your own estimate. Leaving a task open cannot measure attention.
3. Add another 30-minute reading task. The suggested estimate is now 45 minutes. You decide whether to apply it. Reopening or deleting the first task removes its contribution.
4. Export totals if you want to carry estimates forward. In a fresh session, import that file before completing a task. Import replaces prior imported totals. The large session number excludes imported minutes. The category chart and suggestions include them.

**Reloading or leaving the page clears tasks.** Switching between the example and your tasks pauses the active timer. Usage counters are optional and stay on this device. Keep any exported files private.

## How estimates work

For each category, sum the planned and self-reported focused minutes of completed tasks only. Multiply the new plan by `(focused + 30) / (planned + 30)`, limiting the multiplier to 0.5–2. Round to a whole minute and keep the result within 1–720 minutes. The extra 30 minutes reduce the effect of one unusually short task. The timer stops at 24 hours. You can enter 0–1440 minutes on completion. The calculation is local and uses no AI service.

## 中文使用说明

用长伴安排阅读、创作和练习，比较预估时间与实际专注时间。直接打开 `index.html`，点「示例」体验虚构任务，切回「我的任务」开始记录。任务名可留空。计时器只记录经过的时间，完成时可手动修改专注分钟。

先给一项阅读任务安排 30 分钟，完成时填 60 分钟。下次再计划阅读 30 分钟，应用会建议 45 分钟。建议按同类已完成任务的总专注分钟与总计划分钟计算，两者各加 30 分钟平滑，倍率限制在一半至两倍。你可以自行决定是否采用。

刷新或离开页面会清空任务。若想保留校准依据，请手动导出汇总。下一次打开后，在完成首项任务之前导入。新导入的汇总会替换上次导入值。大字显示本次已完成任务的专注时间，分类图与建议包含已导入的汇总。「全部清除」会清空当前页面记录和本机使用统计。下载的文件需要另行删除。

## Build and check

- `python build.py` rebuilds the standalone HTML from the files in `src/` using Python 3.10+ and its standard library.
- `node --test` runs the core tests on Node.js 22+. No npm packages are required.
- Optional browser checks use an existing installation of Python Playwright and Microsoft Edge. From the package directory run `python checks/browser.py .` in a temporary browser profile. The script uses only fictional tasks and does not start a server.
- For static hosting, serve the unmodified UTF-8 file. Do not inject analytics, external assets or minification into the generated page. The inline scripts and styles are verified against content hashes. Avoid sharing an origin with unrelated apps if local statistics are enabled.

The interface supports 简体中文 / 繁體中文 / English / 日本語 / 한국어 / Español / Français / Deutsch / Português / Русский / العربية.
