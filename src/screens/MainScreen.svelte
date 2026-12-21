<script lang="ts">
	import Hero from "../components/main/Hero.svelte";
	import LastRun from "../components/main/LastRun.svelte";
	import ServerList from "../components/main/ServerList.svelte";
	import Icon from "../components/tactile/Icon.svelte";
	import IconButton from "../components/tactile/IconButton.svelte";
	import { t } from "../lib/i18n.svelte";
	import { openWindow } from "../lib/motion";
	import { app } from "../lib/store.svelte";

	function onKey(e: KeyboardEvent) {
		const tag = (document.activeElement as HTMLElement | null)?.tagName;
		if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
		const list = app.dto?.servers ?? [];
		if (!list.length) return;
		if (e.key === "ArrowDown" || e.key === "ArrowUp") {
			if (tag === "BUTTON" && (document.activeElement as HTMLElement)?.closest("[role='radiogroup']")) return;
			e.preventDefault();
			const idx = Math.max(0, list.findIndex((s) => s.id === app.selectedId));
			const delta = e.key === "ArrowDown" ? 1 : -1;
			app.selectedId = list[(idx + delta + list.length) % list.length].id;
		} else if (e.key === "Enter" && tag !== "BUTTON" && tag !== "A") {
			e.preventDefault();
			void app.launch(e.shiftKey);
		}
	}
</script>

<svelte:window onkeydown={onKey} />

<div class="main" use:openWindow>
	<div class="hero" data-part><Hero /></div>
	<div class="side">
		<div class="list" data-part><ServerList /></div>
		{#if app.message}
			<div class="notice" role="status">
				<span class="notice-ic" aria-hidden="true"><Icon name="warning" size={14} /></span>
				<span class="notice-txt">{app.message}</span>
				<IconButton label={t("window.close")} onclick={() => app.dismiss()}><Icon name="close" size={13} /></IconButton>
			</div>
		{/if}
		<div data-part><LastRun /></div>
	</div>
</div>

<style>
	.main {
		height: 100%;
		display: grid;
		grid-template-columns: minmax(0, 1.48fr) minmax(0, 1fr);
		gap: 14px;
		padding: 14px;
	}
	.hero,
	.list {
		min-height: 0;
	}
	.side {
		min-height: 0;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.list {
		flex: 1;
	}
	.notice {
		display: flex;
		align-items: flex-start;
		gap: 9px;
		padding: 9px 7px 9px 12px;
		border: 1px solid color-mix(in srgb, var(--tc-warning) 34%, transparent);
		border-radius: 10px;
		background: color-mix(in srgb, var(--tc-warning) 10%, var(--tc-surface));
		font-size: 12.5px;
		line-height: 1.4;
		color: var(--tc-ink);
	}
	.notice-ic {
		display: inline-flex;
		padding-top: 4px;
		color: var(--tc-warning);
		flex: none;
	}
	.notice-txt {
		flex: 1;
		padding-top: 3px;
		min-width: 0;
		overflow-wrap: anywhere;
	}
</style>
