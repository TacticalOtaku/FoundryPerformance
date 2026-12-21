<script lang="ts">
	import Ring from "../components/splash/Ring.svelte";
	import Band from "../components/tactile/Band.svelte";
	import Label from "../components/tactile/Label.svelte";
	import { backend } from "../lib/api";
	import { t } from "../lib/i18n.svelte";
	import { canSkip, type Phase, ringMode, SplashFlow } from "../lib/splash";

	let { current }: { current: string } = $props();

	let phase = $state<Phase>({ kind: "checking" });
	const flow = new SplashFlow(backend, (p) => (phase = p));
	void flow.run();

	const title = $derived.by(() => {
		switch (phase.kind) {
			case "checking":
				return t("splash.checking");
			case "downloading":
				return t("splash.downloading", { version: phase.version });
			case "verifying":
				return t("splash.verifying");
			case "restarting":
				return t("splash.restarting");
			case "offline":
				return t("splash.offline");
			case "error":
				return t(phase.key);
			case "updated":
				return t("splash.updated", { version: phase.version });
		}
	});

	const sub = $derived.by(() => {
		switch (phase.kind) {
			case "checking":
				return `v${current}`;
			case "downloading":
				return phase.pct === null ? "" : `${phase.pct}%`;
			case "verifying":
				return t("splash.verifyingHint");
			case "restarting":
				return `v${phase.version}`;
			case "offline":
				return t("splash.openingLauncher");
			case "error":
				return t("splash.keptVersion", { version: current });
			case "updated":
				return "";
		}
	});
</script>

<div class="splash" class:compact={phase.kind === "error"} data-tauri-drag-region>
	<div class="brand" data-tauri-drag-region><Label>{t("splash.eyebrow")}</Label></div>
	<div class="ring-slot" data-tauri-drag-region>
		<Ring mode={ringMode(phase)} pct={phase.kind === "downloading" ? (phase.pct ?? 0) : 0} label={t("splash.progressLabel")} />
	</div>
	<p class="title" role="status" aria-live="polite" data-tauri-drag-region>{title}</p>
	{#if phase.kind === "downloading" && phase.pct !== null}
		<div class="bar" data-tauri-drag-region><Band value={phase.pct / 100} animate={false} /></div>
	{/if}
	{#if sub}
		<p class="sub" class:prose={phase.kind === "error"} data-tauri-drag-region>{sub}</p>
	{/if}
	{#if canSkip(phase)}
		<button type="button" class="ghost" onclick={() => void flow.skip()}>{t("splash.skip")}</button>
	{:else if phase.kind === "error"}
		<button type="button" class="ghost strong" onclick={() => void flow.close()}>{t("splash.openLauncher")}</button>
	{/if}
</div>

<style>
	.splash {
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 20px 18px 18px;
		user-select: none;
	}
	.compact {
		padding-top: 16px;
	}
	.brand {
		margin-bottom: 22px;
		pointer-events: none;
	}
	.compact .brand {
		margin-bottom: 12px;
	}
	.ring-slot {
		pointer-events: none;
	}
	.title {
		margin-top: 20px;
		padding: 0 8px;
		font: 600 14.5px/1.3 var(--tc-font-ui);
		text-align: center;
		color: var(--tc-ink);
	}
	.bar {
		width: min(176px, 100%);
		margin-top: 10px;
		pointer-events: none;
	}
	.sub {
		margin-top: 6px;
		padding: 0 10px;
		color: var(--tc-muted);
		font: 500 12px/1.4 var(--tc-font-mono);
		text-align: center;
	}
	.prose {
		font-family: var(--tc-font-ui);
	}
	.ghost {
		flex: none;
		margin-top: auto;
		height: 30px;
		padding: 0 14px;
		border: 1px solid var(--tc-line-strong);
		border-radius: 7px;
		background: var(--tc-control-bg);
		color: var(--tc-muted);
		font: 500 12px/1 var(--tc-font-ui);
		white-space: nowrap;
		cursor: pointer;
		transition:
			background-color 140ms var(--tc-ease),
			color 140ms var(--tc-ease),
			border-color 140ms var(--tc-ease);
	}
	.ghost:hover {
		background: var(--tc-control-hover);
		border-color: var(--tc-focus-border);
		color: var(--tc-ink);
	}
	.strong {
		background: var(--tc-accent);
		border-color: transparent;
		color: var(--tc-on-accent);
		font-weight: 600;
	}
	.strong:hover {
		background: var(--tc-accent);
		color: var(--tc-on-accent);
		filter: brightness(1.06);
	}
</style>
