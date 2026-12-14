const baseUrl = "https://api.tokenlane.de/v1";
const levels = ["minimal", "low", "medium", "high", "xhigh", "max"];

function thinking(efforts, mandatory) {
  const thinkingLevelMap = Object.fromEntries(
    levels.map((v) => [v, efforts.includes(v) ? v : null]),
  );
  thinkingLevelMap.off = mandatory ? null : "none";
  return { reasoning: efforts.length > 0, thinkingLevelMap };
}

function chatModel(row, fx) {
  const pricing = row.pricing;
  const usd = pricing?.original?.currency === "USD" ? pricing.original : undefined;
  const rate = usd ? 1 : pricing?.currency === "EUR" ? fx : undefined;
  const price = (key) => 1e6 * Number((usd ?? pricing)?.[key] ?? 0) * rate;
  const contextWindow = row.context_length;
  const efforts = row.reasoning?.supported_efforts ?? [];
  return {
    id: row.id,
    name: row.name || row.id,
    ...thinking(efforts, row.reasoning?.mandatory),
    input: row.architecture?.input_modalities?.includes("image") ? ["text", "image"] : ["text"],
    contextWindow,
    maxTokens: Math.min(contextWindow, row.top_provider?.max_completion_tokens || 16384),
    cost: {
      input: price("prompt"),
      output: price("completion"),
      cacheRead: price("input_cache_read"),
      cacheWrite: price("input_cache_write"),
    },
    compat: { supportsDeveloperRole: false, supportsStore: false, supportsReasoningEffort: true },
  };
}

// Pi initializes its picker without network access. Public fallback IDs only.
const fallback = [
  [
    "deepseek/deepseek-v4.1-flash-1017",
    "DeepSeek V4.1 Flash 1017",
    1048576,
    384000,
    0.2,
    0.8,
    0.006,
    ["none", "low", "medium", "high", "xhigh", "max"],
    true,
  ],
  [
    "z-ai/glm-5.3-flash",
    "GLM-5.3-Flash",
    1048576,
    131072,
    0.1082,
    0.4328,
    0.02705,
    ["low", "high", "max"],
    true,
  ],
  [
    "z-ai/glm-5.3",
    "GLM-5.3",
    1048576,
    131072,
    0.9738,
    1.9476,
    0.9738,
    ["none", "low", "high", "max"],
    false,
  ],
  [
    "moonshotai/kimi-k3.1-pro",
    "Kimi K3.1 Pro",
    1048576,
    65536,
    1.93678,
    9.6839,
    0.19476,
    ["none", "low", "medium", "high", "max"],
    true,
  ],
].map(([id, name, contextWindow, maxTokens, input, output, cacheRead, efforts, image]) => ({
  id,
  name,
  contextWindow,
  maxTokens,
  input: image ? ["text", "image"] : ["text"],
  cost: { input, output, cacheRead, cacheWrite: 0 },
  ...thinking(efforts, !efforts.includes("none")),
  compat: { supportsDeveloperRole: false, supportsStore: false, supportsReasoningEffort: true },
}));

const allow = process.env.TOKENLANE_MODELS?.split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const visible = (model) => !allow?.length || allow.includes(model.id);

async function discover({ signal, allowNetwork, credential }) {
  const key = credential?.key ?? process.env.TOKENLANE_API_KEY;
  if (!allowNetwork || !key) return fallback.filter(visible);
  const options = {
    headers: { Authorization: "Bearer " + key },
    redirect: "error",
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)].filter(Boolean)),
  };
  // /models is public, even when the supplied credential is invalid.
  const check = await fetch(baseUrl + "/key", options);
  await check.body?.cancel();
  if (!check.ok)
    throw new Error(
      "Tokenlane key check failed (HTTP " + check.status + "). Check your workspace key and quota.",
    );
  const response = await fetch(
    baseUrl + "/models?endpoints=/v1/chat/completions&supported_parameters=tools",
    options,
  );
  if (!response.ok)
    throw new Error("Tokenlane catalog unavailable (HTTP " + response.status + ").");
  const { data } = await response.json();
  if (!Array.isArray(data)) throw new Error("Invalid Tokenlane model catalog.");
  const fx = data
    .map((m) => Number(m?.pricing?.original?.exchange_rate?.per_eur))
    .find((v) => v > 0 && Number.isFinite(v));

  return data
    .filter(
      (m) =>
        m?.id && m.context_length > 0 && m.supported_parameters?.includes("tools") && visible(m),
    )
    .map((m) => chatModel(m, fx))
    .filter((m) => Object.values(m.cost).every((v) => Number.isFinite(v) && v >= 0));
}

export default function tokenlane(pi) {
  pi.registerProvider("tokenlane", {
    name: "Tokenlane",
    api: "openai-completions",
    baseUrl,
    apiKey: "$TOKENLANE_API_KEY",
    models: fallback.filter(visible),
    refreshModels: discover,
  });
  let sort = "auto";
  pi.on("session_start", () => {
    sort = "auto";
  });
  pi.registerCommand("tokenlane", {
    description: "Route Tokenlane requests: auto, price, latency or throughput",
    async handler(args, ctx) {
      const choice = args.trim();
      if (choice && !["auto", "price", "latency", "throughput"].includes(choice)) {
        ctx.ui.notify("Use /tokenlane auto, price, latency or throughput", "warning");
        return;
      }
      if (choice) sort = choice;
      ctx.ui.notify("Tokenlane routing: " + sort + ". Workspace and key policies apply.", "info");
    },
  });
  pi.on("before_provider_request", (event, ctx) => {
    if (ctx.model?.provider !== "tokenlane" || sort === "auto") return;
    const body = event.payload;
    if (!body || typeof body !== "object" || body.provider?.sort || body.provider?.order) return;
    return { ...body, provider: { ...body.provider, sort } };
  });
}
