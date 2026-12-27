# Privacy · 隐私

## What stays in the page

Task names, categories, planned minutes, timers and corrections live in the current page. No sign-in, cloud sync, model calls, advertising, tracking pixels, remote fonts, microphone, clipboard access or background service is used. Task names are optional. All bundled examples are fictional. The page requests no network access after loading. A hosting provider can still log the initial page request. Open the downloaded HTML locally for offline use.

The interface does not save task content to browser storage. Closing or reloading discards it from the application. This is not a promise of secure deletion from the operating system, browser history, session recovery, screenshots, extensions, input methods, backups or downloaded files. Avoid private details on shared devices.

## Optional usage counts

Off by default. When enabled, local storage holds one key, `focus-grove.1.events`. Its UTC day buckets contain only three integers for opens, actions and file exports. Older buckets disappear on access after 30 days. Switch the counter off to delete this key. The usage export contains the product ID, schema version and three combined totals. It omits daily buckets and task data. Browsers may deny local storage on local files.

## Optional totals export

Example for a single reading task:

```json
{"format":"focus-grove/1","totals":[[1,30,45],[0,0,0],[0,0,0],[0,0,0]]}
```

The four positions represent reading, creating, practice and other. Each triple records completed count, planned minutes and focused minutes. There are no task names, exact timestamps, row identifiers or free-text fields. A one-task category reveals the minutes for that task. Treat both exports as private. Downloaded files are unencrypted. Only import totals you trust. The file reader accepts up to 4 KiB and validates the schema and numeric ranges. The page has no automatic import.

## 中文

任务内容只在当前页面处理。默认不写入浏览器存储，语言设置也不持久化。使用统计默认关闭。选择开启后，本机只记录按 UTC 日期汇总的打开、操作和导出次数，访问时清理超出 30 天的数据。关闭统计即可删除计数。

手动导出的汇总文件按阅读、创作、练习、其他四类排列，每类只有完成数、计划分钟、专注分钟。即使没有姓名和日期，单项类别仍可能暴露具体时长。汇总和统计文件均未加密，请妥善保管。下载的文件不受页面清除功能控制。浏览器扩展、设备备份、系统输入法或屏幕录制也不受页面控制。

如使用托管页面，托管平台仍可能记录首次访问请求。离线使用可直接打开下载的 HTML。请勿将个人导出文件、真实任务截图或浏览器配置提交到开源仓库。
