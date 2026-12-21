<script lang="ts">
	import { onMount } from "svelte";
	import { backend } from "../lib/api";
	import { formatBytes } from "../lib/bytes";
	import { locale, t } from "../lib/i18n.svelte";
	import { app } from "../lib/store.svelte";
	import { tip, tipFor } from "../lib/tooltip.svelte";
	import Band from "./tactile/Band.svelte";
	import Button from "./tactile/Button.svelte";
	import Icon from "./tactile/Icon.svelte";
	import Label from "./tactile/Label.svelte";

	type Phase = { kind: "idle" } | { kind: "armed" } | { kind: "busy" } | { kind: "done"; text: string; warn: boolean };

	const ARM_MS = 4000;
	const RESULT_MS = 5000;

	let bytes = $state<number | null>(null);
	let phase = $state<Phase>({ kind: "idle" });
	let timer: ReturnType<typeof setTimeout> | undefined;

	const limit = $derived((app.dto?.settings.engine.diskCacheMb ?? 2048) * 1024 * 1024);
	const fmt = (n: number) => formatBytes(n, { mb: t("unit.mb"), gb: t("unit.gb") }, locale());

	onMount(() => {
		let gone = false;
		void backend
			.cacheSize()
			.then((n) => {
				if (!gone) bytes = n;
			})
			.catch(() => {});
		return () => {
			gone = true;
			clearTimeout(timer);
		};
	});

	function later(ms: number) {
		clearTimeout(timer);
		timer = setTimeout(() => (phase = { kind: "idle" }), ms);
	}

	async function onPress() {
		if (phase.kind === "busy") return;
		if (phase.kind !== "armed") {
			phase = { kind: "armed" };
			later(ARM_MS);
			return;
		}
		clearTimeout(timer);
		phase = { kind: "busy" };
		try {
			const r = await backend.clearCache();
			bytes = await backend.cacheSize().catch(() => 0);
			phase = r.pending
				? { kind: "done", text: t("cache.pending"), warn: true }
				: { kind: "done", text: t("cache.freed", { size: fmt(r.freed) }), warn: false };
		} catch (e) {
			phase = { kind: "done", text: t(String(e)), warn: true };
		}
		later(RESULT_MS);
	}

	const label = $derived(
		phase.kind === "armed" ? t("cache.confirm") : phase.kind === "busy" ? t("cache.clearing") : phase.kind === "done" ? phase.text : t("cache.clear")
	);
</script>

<div class="cache" {@attach tip(() => tipFor("cacheClear", t("cache.title")))}>
	<div class="head">
		<Label>{t("cache.title")}</Label>
		<span class="used">{bytes === null ? "…" : `${fmt(bytes)} / ${fmt(limit)}`}</span>
	</div>
	<Band value={bytes === null ? 0 : bytes / limit} label={t("cache.title")} />
	<div class="act">
		<Button
			danger
			armed={phase.kind === "armed" || (phase.kind === "done" && phase.warn)}
			aria-live="polite"
			disabled={phase.kind === "busy"}
			onclick={onPress}
		>
			<Icon name={phase.kind === "done" && !phase.warn ? "check" : "trash"} size={13} />
			{label}
		</Button>
	</div>
</div>

<style>
	.cache {
		display: grid;
		gap: 10px;
		padding: 13px 14px;
		border: 1px solid var(--tc-line);
		border-radius: 10px;
		background: var(--tc-control-bg);
	}
	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.used {
		font: 600 12px/1 var(--tc-font-mono);
		color: var(--tc-ink);
	}
	.act {
		display: flex;
		padding-top: 2px;
	}
</style>
