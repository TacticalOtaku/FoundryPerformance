<script lang="ts">
	import { t } from "../../lib/i18n.svelte";
	import { rise } from "../../lib/motion";
	import { app, type KnobPosition, PROFILE_POSITIONS, profileTipKey } from "../../lib/store.svelte";
	import Icon from "../tactile/Icon.svelte";
	import IconButton from "../tactile/IconButton.svelte";
	import Label from "../tactile/Label.svelte";
	import Pill from "../tactile/Pill.svelte";
	import Primary from "../tactile/Primary.svelte";
	import Segments from "../tactile/Segments.svelte";
	import Shell from "../tactile/Shell.svelte";

	const sel = $derived(app.selected);
	const view = $derived(sel ? app.slotView(sel) : null);
	const knob = $derived(app.knobPosition);
	const statusTip = $derived(view ? { title: t(`status.${view.status}`), body: t(view.detailKey, { world: view.world }) } : undefined);
	const profiles = $derived(
		PROFILE_POSITIONS.map((p) => ({ value: p, label: t(`profile.${p}.long`), short: t(`profile.${p}`), arrowSkip: p === "manual" }))
	);

	let shift = $state(false);
	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;
	const track = (e: KeyboardEvent) => (shift = e.shiftKey);
	const goLabel = $derived(app.launching ? t("main.launching") : shift ? t("main.launchSafe") : t("main.launch"));

	async function copyUrl() {
		if (!sel) return;
		try {
			await navigator.clipboard.writeText(sel.url);
			copied = true;
			clearTimeout(copyTimer);
			copyTimer = setTimeout(() => (copied = false), 1500);
		} catch {
			/* clipboard unavailable */
		}
	}
</script>

<svelte:window onkeydown={track} onkeyup={track} onblur={() => (shift = false)} />

<Shell fill pad="24px 26px 22px">
	{#if sel && view}
		<div class="top">
			<Label>{view.reason === "last" ? t("main.continue") : t("main.selected")}</Label>
			<Pill tone={view.tone} tip={statusTip}>
				<span class={["sdot", view.tone, { hollow: view.status !== "running" && view.status !== "idle" }]} aria-hidden="true"></span>
				{t(`status.${view.status}`)}
			</Pill>
			<span class="sp"></span>
			<IconButton label={copied ? t("main.copied") : t("main.copyUrl")} onclick={() => void copyUrl()}>
				<Icon name={copied ? "check" : "copy"} size={14} />
			</IconButton>
			<IconButton label={t("main.openBrowser")} onclick={() => void app.openExternal(sel.url)}>
				<Icon name="external" size={14} />
			</IconButton>
			<IconButton label={t("main.edit")} onclick={() => app.editSlot(sel)}>
				<Icon name="edit" size={14} />
			</IconButton>
			<IconButton label={t("main.refresh")} onclick={() => void app.probe(sel)}>
				<Icon name="refresh" size={14} spin={view.status === "checking"} />
			</IconButton>
		</div>

		<div class="grow"></div>

		<div class="intent" use:rise={sel.id}>
			<h1 class="name">{sel.name}</h1>
			<div class="meta">
				<span class="host">{view.host}</span>
				{#if view.world}
					<span class="sep" aria-hidden="true">·</span>
					<span class="world">{view.world}</span>
				{/if}
				{#if view.users !== null}
					<span class="sep" aria-hidden="true">·</span>
					<span class="users"><Icon name="users" size={12} />{t("main.users", { n: view.users })}</span>
				{/if}
				{#if view.version}
					<span class="sep" aria-hidden="true">·</span>
					<span class="ver">v{view.version}</span>
				{/if}
			</div>
			{#if view.reason}
				<span class="why"><Icon name="clock" size={12} />{t(`main.reason.${view.reason}`)}</span>
			{/if}
		</div>

		<div class="grow"></div>

		<div class="controls">
			<Segments label={t("main.profile")} options={profiles} value={knob} onchange={(p: KnobPosition) => app.setKnob(p)} />
			<p class="ptip">{t(profileTipKey(knob))}</p>
			<Primary size="lg" kbd="ENTER" busy={app.launching} onclick={(e: MouseEvent) => app.launch(e.shiftKey)}>{goLabel}</Primary>
			<p class="hint">
				<kbd class="fp-kbd">SHIFT</kbd>
				<span>{t("main.safeHint").replace(/^SHIFT\s*[—-]\s*/i, "")}</span>
			</p>
		</div>
	{:else}
		<div class="empty">
			<span class="empty-ic" aria-hidden="true"><Icon name="app" size={28} /></span>
			<h1 class="name empty-title">{t("main.noServer")}</h1>
			<p class="empty-hint">{t("main.emptyHint")}</p>
			<div class="empty-cta">
				<Primary size="lg" icon="plus" onclick={() => app.newSlot()}>{t("main.addServer")}</Primary>
			</div>
		</div>
	{/if}
</Shell>

<style>
	.top {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 28px;
	}
	.sp {
		flex: 1;
	}
	.sdot {
		width: 6px;
		height: 6px;
		border-radius: 99px;
		background: currentColor;
	}
	.sdot.hollow {
		background: transparent;
		box-shadow: inset 0 0 0 1.4px currentColor;
	}
	.grow {
		flex: 1;
		min-height: 16px;
	}
	.intent {
		display: grid;
		justify-items: start;
		min-width: 0;
	}
	.name {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		overflow-wrap: anywhere;
		font: 700 clamp(30px, 4.4vw, 44px)/1.08 var(--tc-font-display);
		letter-spacing: -0.03em;
		text-wrap: balance;
		color: var(--tc-ink);
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 5px 8px;
		margin-top: 12px;
		font: 500 12px/1.4 var(--tc-font-mono);
		color: var(--tc-muted);
	}
	.host {
		color: var(--tc-ink);
		opacity: 0.86;
	}
	.sep {
		opacity: 0.45;
	}
	.users {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		color: var(--tc-good);
	}
	.why {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		margin-top: 14px;
		padding: 4px 10px;
		border: 1px solid var(--tc-line-strong);
		border-radius: 999px;
		background: var(--tc-control-bg);
		font: 500 11.5px/1.2 var(--tc-font-ui);
		color: var(--tc-muted);
	}
	.why :global(.ic) {
		color: var(--tc-accent-text);
	}
	.controls {
		display: grid;
		padding-top: 18px;
		border-top: 1px solid var(--tc-line);
	}
	.ptip {
		min-height: 34px;
		margin: 8px 2px 14px;
		font-size: 12.5px;
		line-height: 1.4;
		color: var(--tc-muted);
	}
	.hint {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
		margin-top: 10px;
		font: 500 11px/1.3 var(--tc-font-mono);
		color: var(--tc-muted);
	}
	.empty {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		gap: 12px;
		padding: 20px;
	}
	.empty-ic {
		width: 52px;
		height: 52px;
		display: grid;
		place-items: center;
		border: 1px solid var(--tc-line-strong);
		border-radius: 12px;
		background: var(--tc-elevated);
		color: var(--tc-accent-text);
		margin-bottom: 4px;
	}
	.empty-title {
		font-size: 24px;
		max-width: 18ch;
	}
	.empty-hint {
		max-width: 34ch;
		font-size: 13px;
		color: var(--tc-muted);
	}
	.empty-cta {
		width: min(280px, 100%);
		margin-top: 8px;
	}
</style>
