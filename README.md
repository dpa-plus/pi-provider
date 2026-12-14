# Tokenlane for Pi

Use [Tokenlane](https://tokenlane.de/) with a business workspace and Pi 1.10.0. The package uses Pi's built-in OpenAI chat transport. It has no install scripts or runtime dependencies.

## Start

Create a dedicated inference key with a spending limit. Set `TOKENLANE_API_KEY` in your shell using your secret manager. Keep the key out of repositories and command history.

```sh
pi install npm:@tokenlane/pi-provider
pi --list-models tokenlane
pi --model tokenlane/deepseek/deepseek-v4.1-flash-1017
```

For a project install, use `pi install -l npm:@tokenlane/pi-provider@0.1.0`. Each developer supplies their own key. To narrow the picker before launch, set:

```sh
export TOKENLANE_MODELS='deepseek/deepseek-v4.1-flash-1017,z-ai/glm-5.3-flash'
```

## Controls

Use `/model` to switch. Pi starts with four public IDs. Online refresh checks the key and asks for chat models with tool support. Private catalog rows are not saved by this extension. A listed model may still be blocked at request time. Enforce access through workspace or key policies. The local filter only changes the picker.

Use `/tokenlane` to see the current routing preference. Pick `/tokenlane price`, `/tokenlane latency` or `/tokenlane throughput` for this session. Use `/tokenlane auto` to return to the gateway default. Explicit provider order and sorting take precedence. Choose thinking levels in Pi. Some models require reasoning.

## Data and costs

Pi sends requests, including tool results, to https://api.tokenlane.de/v1. Tokenlane selects an eligible route. [Gateway defaults](https://tokenlane.de/docs/guides/plugins) apply, including tool-call repair. This extension never enables additional services or overrides workspace rules. Use dedicated workspace settings for sensitive projects.

Pi shows estimated USD rates before platform fees. Offline estimates use the 2026-12-14 catalog (1.082 USD/EUR). Live estimates use original USD rates or the exchange rate from the catalog. Check your Tokenlane receipts for billed EUR totals.

Remove with `pi remove npm:@tokenlane/pi-provider`. Add `-l` for a project install. Revoke unused keys separately.
