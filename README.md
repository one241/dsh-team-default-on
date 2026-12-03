# dsh-team-default-on

让 DeepSeek Harness **每个新建会话都默认开启「智能体团队协作」**，不必每次手动点。

[English](README.en.md) · [License](LICENSE)

![license](https://img.shields.io/badge/license-MIT-2ea44f)
![platform](https://img.shields.io/badge/DeepSeek%20Harness-0.2.x-1f6feb)
![type](https://img.shields.io/badge/type-DSH%20bundle-8957e5)

---

## 问题

`@deepseek-ai/dsh-agent-team` 提供了 `defaultEnabled` 配置项，但它在 Web / 桌面宿主上并不生效。

原因在插件内部：`ctx.on('agent/created', …)` 没有带 `{ global: true }`，而宿主（会话控制器）创建的 agent 不在该插件的作用域内，监听器收不到事件，配置写了等于白写。

同类反馈：<https://github.com/deepseek-ai/deepseek-harness/discussions/13115>

## 方案

一个约 30 行的 Host bundle：用**全局监听**注册同一个事件，在会话创建时调用公开服务 `agentTeams.setEnabled`。

不打补丁、不碰 `app.asar`、不用私有接口——官方修好 `defaultEnabled` 之后，直接卸掉本插件即可。

## 行为

- 只作用于**新建的根会话**：`source === 'startup'`，且不是子代理（`origin !== 'subagent'`）。
- 已有会话保持自己保存的选择；在某个会话里手动关掉团队协作，它就一直关着。
- 失败只记 warning，不阻断会话创建——插件坏掉不能连带用户开不了会话。
- 已开启的会话直接跳过，不重复写入。

## 安装

### 方式一：插件页安装（推荐）

在 DSH 插件页「添加插件」选择本仓库目录，安装后在插件列表里会看到「团队默认开启」，开关默认打开。

```bash
gh repo clone one241/dsh-team-default-on
```

### 方式二：`plugin_manager` 安装

让 Agent 调用 `plugin_manager` 的 `install_bundle`，目标填本地路径或仓库地址。

### 方式三：手动挂到 profile

在 profile 的 `cordis.patch.yml` 中插入：

```yaml
- insert:
    - id: team-default-on
      name: 'dsh-team-default-on'
```

并把本目录 link 进该 profile 的 `dependencies`（如 `link:/path/to/dsh-team-default-on`）。

## 卸载

插件页关掉开关，或从 profile 的 `dependencies` 与 `bundles` 中移除本包；文件可整体删除。

## 兼容性

- 在 DeepSeek Harness 桌面端 `0.2.x` 上验证。
- 依赖公开服务 `agentTeams`；插件通过 `inject` 声明依赖，宿主未启用团队能力时不会加载。
- 官方修复 `defaultEnabled` 后，本插件可直接废弃。

## 成本

团队模式会为每个新会话常驻团队协调提示词与 4 个任务工具，因此每个新会话会多花这部分 token。不需要时可随时关掉。

## 实现

`index.js` 只做三件事：过滤事件来源、判断是否已开启、调用公开服务写入。完整逻辑与注释见源码。

## License

[MIT](LICENSE)
