<script lang="ts">
	import { t } from "../../lib/i18n.svelte";
	import { countTo } from "../../lib/motion";
	import { app } from "../../lib/store.svelte";
	import Core from "../tactile/Core.svelte";
	import Label from "../tactile/Label.svelte";

	const view = $derived(app.selected ? app.slotView(app.selected) : null);
	const run = $derived(view?.run ?? null);
	const history = $derived(view?.history ?? []);
</script>

<!-- Statblock ledger card with compact multi-profile run history comparison -->
<Core pad="14px 16px">
	<div class="top">
		<Label>{t(run?.kind === "bench" ? "main.lastBench" : "main.lastSession")}</Label>
		{#if run}<span class="prof">{t(`profile.${run.profile}.long`)}</span>{/if}
	</div>

	{#if run}
		<div class="grid">
			<div class="stat">
				<span class="val" use:countTo={run.fps}></span>
				<span class="unit">FPS</span>
			</div>
			<div class="stat">
				<span class="val sub" use:countTo={run.low1}></span>
				<span class="unit">{t("main.low1")}</span>
			</div>
			{#if run.min !== undefined}
				<div class="stat">
					<span class="val sub" use:countTo={run.min}></span>
					<span class="unit">{t("main.minFps")}</span>
				</div>
			{/if}
		</div>

		{#if history.length > 1}
			<div class="hist" aria-label={t("main.history")}>
				{#each history.slice(0, 4) as h, i (`${h.at}-${h.kind}-${i}`)}
					<div class="hrow">
						<span class="hp">{t(`profile.${h.profile}`)}{#if h.kind === "bench"} · {t("main.benchTag")}{/if}</span>
						<span class="hv"><b>{Math.round(h.avg)}</b> / {Math.round(h.low1)}</span>
					</div>
				{/each}
			</div>
		{/if}
	{:else}
		<p class="nodata">{t("main.noData")}</p>
	{/if}
</Core>

<style>
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
	}
	.prof {
		padding: 2px 7px;
		border: 1px solid var(--tc-line-strong);
		border-radius: 999px;
		background: var(--tc-control-bg);
		color: var(--tc-muted);
		font: 600 9.5px/1.2 var(--tc-font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.grid {
		display: flex;
		align-items: baseline;
		gap: 18px;
		margin-top: 10px;
	}
	.stat {
		display: inline-flex;
		align-items: baseline;
		gap: 5px;
		min-width: 0;
	}
	.val {
		font: 700 28px/1 var(--tc-font-display);
		letter-spacing: -0.03em;
		color: var(--tc-ink);
	}
	.val.sub {
		font-size: 18px;
		color: var(--tc-muted);
	}
	.unit {
		font: 600 9.5px/1 var(--tc-font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--tc-muted);
	}
	.hist {
		display: grid;
		gap: 4px;
		margin-top: 12px;
		padding-top: 10px;
		border-top: 1px solid var(--tc-line);
	}
	.hrow {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		font: 500 10.5px/1.25 var(--tc-font-mono);
		color: var(--tc-muted);
	}
	.hp {
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
	.hv b {
		color: var(--tc-ink);
		font-weight: 600;
	}
	.nodata {
		margin-top: 10px;
		font: 500 12px/1.3 var(--tc-font-mono);
		color: var(--tc-muted);
	}
</style>
