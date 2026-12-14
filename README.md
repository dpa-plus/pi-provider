<p align="center">
  <a href="https://tokenlane.de/"><img src="https://raw.githubusercontent.com/dpa-plus/pi-provider/main/.github/assets/tokenlane.png" width="100%" alt="Tokenlane for Pi" /></a>
</p>

<p align="center">
  <a href="#install"><strong>Install</strong></a> &nbsp;·&nbsp; <a href="#session-commands"><strong>Commands</strong></a> &nbsp;·&nbsp; <a href="https://www.npmjs.com/package/@tokenlane/pi-provider"><strong>npm</strong></a> &nbsp;·&nbsp; <a href="https://tokenlane.de/docs"><strong>Tokenlane docs</strong></a>
</p>

Pick a tool-capable model in Pi and adjust routing as you work. The extension uses Pi’s built-in OpenAI chat transport and has no runtime dependencies or install scripts.

## Install

Create a dedicated inference key in your Tokenlane workspace and set a spending limit. Supply `TOKENLANE_API_KEY` through your shell’s secret manager. Keep the key out of command history and project files.

```sh
pi install npm:@tokenlane/pi-provider
pi --list-models tokenlane
```

Start a session with a model your key can use. This example pins a specific model version.

```sh
pi --model tokenlane/deepseek/deepseek-v4.1-flash-1017
```

Tested with Pi 1.10.0. For a project-local install, run `pi install -l npm:@tokenlane/pi-provider@0.1.0`. Each developer supplies their own key.

## Session commands

| Command | Effect |
| --- | --- |
| `/model` | Switch models in Pi |
| `/tokenlane` | Show the current routing preference |
| `/tokenlane latency` | Prefer a shorter wait for the first token |
| `/tokenlane throughput` | Prefer faster token generation |
| `/tokenlane price` | Prefer lower-cost routes |
| `/tokenlane auto` | Restore the gateway default |

The preference resets on a new session. Explicit provider order and sorting take precedence. Choose thinking levels in Pi. Some models require reasoning.

## Filter the model picker

Pi starts with four public IDs. Online refresh checks the key and loads chat models with tool support. The extension does not persist private catalog entries. To narrow the picker before launch, set the following variable.

```sh
export TOKENLANE_MODELS='deepseek/deepseek-v4.1-flash-1017,z-ai/glm-5.3-flash'
```

The filter changes what appears in Pi. Enforce access with workspace or key policies. A listed model may still be blocked at request time.

## Data and costs

Pi sends requests, including tool results, to `https://api.tokenlane.de/v1`. Tokenlane selects an eligible route. [Gateway defaults](https://tokenlane.de/docs/guides/plugins) apply, including tool-call repair. This extension never enables additional services or overrides workspace rules. Use dedicated workspace settings for sensitive projects.

Pi shows estimated USD rates before platform fees. Offline estimates use the 2026-12-14 catalog (1.082 USD/EUR). Live estimates use original USD rates or the exchange rate from the catalog. Check your Tokenlane receipts for billed EUR totals.

## Uninstall

Remove with `pi remove npm:@tokenlane/pi-provider`. Add `-l` for a project install. Revoke unused keys separately.

---

[Tokenlane](https://tokenlane.de/) · [Integration examples](https://github.com/dpa-plus/tokenlane-examples) · [Report an issue](https://github.com/dpa-plus/pi-provider/issues)

Keep keys, prompts and customer data out of public issues.
