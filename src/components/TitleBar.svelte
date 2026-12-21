<script lang="ts">
	import type { Snippet } from "svelte";
	import { backend } from "../lib/api";
	import { t } from "../lib/i18n.svelte";
	import Icon from "./tactile/Icon.svelte";
	import IconButton from "./tactile/IconButton.svelte";

	/** `start` — after title (version, update); `end` — before window buttons (GPU, Tuning). */
	let { start, end }: { start?: Snippet; end?: Snippet } = $props();

	let maximized = $state(false);
	$effect(() => {
		let off: (() => void) | undefined;
		let gone = false;
		backend.onMaximized((on) => (maximized = on)).then((u) => (gone ? u() : (off = u)));
		return () => {
			gone = true;
			off?.();
		};
	});
</script>

<header class="bar" data-tauri-drag-region>
	<span class="app" aria-hidden="true" data-tauri-drag-region><Icon name="app" size={16} /></span>
	<b class="ttl" data-tauri-drag-region>Foundry Performance</b>
	{#if start}{@render start()}{/if}
	<span class="sp" data-tauri-drag-region></span>
	{#if end}{@render end()}{/if}
	<span class="sep" aria-hidden="true"></span>
	<span class="wb">
		<IconButton label={t("window.minimize")} size={30} onclick={() => backend.minimize()}><Icon name="minimize" size={14} /></IconButton>
		<IconButton label={t(maximized ? "window.restore" : "window.maximize")} size={30} onclick={() => backend.toggleMaximize()}>
			<Icon name={maximized ? "restore" : "maximize"} size={13} />
		</IconButton>
		<IconButton label={t("window.close")} size={30} danger onclick={() => backend.close()}><Icon name="close" size={14} /></IconButton>
	</span>
</header>

<style>
	.bar {
		height: 46px;
		display: flex;
		align-items: center;
		gap: 9px;
		padding: 0 8px 0 12px;
		background: var(--tc-surface);
		border-bottom: 1px solid var(--tc-line);
		user-select: none;
	}
	.app {
		width: 26px;
		height: 26px;
		display: grid;
		place-items: center;
		flex: none;
		border: 1px solid var(--tc-line-strong);
		border-radius: 7px;
		background: var(--tc-elevated);
		color: var(--tc-accent-text);
	}
	/* Decorative elements let pointer drags pass through to the bar */
	.app :global(svg),
	.bar :global(span.chip),
	.bar :global(span.pill) {
		pointer-events: none;
	}
	.ttl {
		font: 600 13.5px/1.1 var(--tc-font-ui);
		letter-spacing: -0.01em;
		color: var(--tc-ink);
		white-space: nowrap;
	}
	.sp {
		flex: 1;
		align-self: stretch;
	}
	.sep {
		width: 1px;
		height: 18px;
		background: var(--tc-line-strong);
		margin: 0 2px;
		flex: none;
	}
	.wb {
		display: flex;
		gap: 2px;
	}
</style>
