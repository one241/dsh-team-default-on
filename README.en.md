# dsh-team-default-on

Make DeepSeek Harness **turn on Agent Teams for every new Session** — no manual toggle.

[中文](README.md) · [License](LICENSE)

![license](https://img.shields.io/badge/license-MIT-2ea44f)
![platform](https://img.shields.io/badge/DeepSeek%20Harness-0.2.x-1f6feb)
![type](https://img.shields.io/badge/type-DSH%20bundle-8957e5)

---

## The problem

`@deepseek-ai/dsh-agent-team` ships a `defaultEnabled` option, but it does nothing on the Web / Desktop host.

The plugin registers `ctx.on('agent/created', …)` without `{ global: true }`. Agents created by the host (from the session controller) live outside that plugin's scope, so the listener never fires and the setting is ignored.

Related discussion: <https://github.com/deepseek-ai/deepseek-harness/discussions/13115>

## The fix

A ~30-line host bundle: register the same event as a **global** listener and call the public `agentTeams.setEnabled` service when a Session is created.

No patching, no touching `app.asar`, no private APIs — once upstream fixes `defaultEnabled`, uninstall this bundle.

## Behaviour

- Fresh **root** Sessions only: `source === 'startup'` and not a subagent (`origin !== 'subagent'`).
- Existing Sessions keep their own saved choice; turning Teams off inside one Session stays off.
- Failures are logged as warnings and swallowed — a broken plugin must never block Session creation.
- Sessions that already have Teams enabled are skipped.

## Install

### Option 1 — plugin page (recommended)

Add the repository directory from the DSH plugin page. It appears as "团队默认开启 / Team default on", switched on.

```bash
gh repo clone one241/dsh-team-default-on
```

### Option 2 — `plugin_manager`

Have the agent call `plugin_manager` with `install_bundle`, pointing at the local path or repository URL.

### Option 3 — attach it to a profile manually

Insert into the profile's `cordis.patch.yml`:

```yaml
- insert:
    - id: team-default-on
      name: 'dsh-team-default-on'
```

And link the directory into that profile's `dependencies` (e.g. `link:/path/to/dsh-team-default-on`).

## Uninstall

Switch it off in the plugin page, or remove the package from the profile's `dependencies` and `bundles`. The files can be deleted entirely.

## Compatibility

- Verified on the DeepSeek Harness desktop host, `0.2.x`.
- Depends on the public `agentTeams` service, declared through `inject`; it is not loaded where the host has no team capability.
- Once upstream fixes `defaultEnabled`, this bundle can be retired.

## Cost

Team mode keeps the team-coordination prompt and four task tools resident for every new Session, so each new Session spends that much more context. Turn it off when you don't need it.

## Implementation

`index.js` does three things: filter the event source, check whether Teams is already on, and call the public service. See the source for the annotated logic.

## License

[MIT](LICENSE)
