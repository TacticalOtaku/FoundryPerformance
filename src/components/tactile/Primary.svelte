<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLButtonAttributes } from "svelte/elements";
	import { press } from "../../lib/motion";
	import Icon, { type IconName } from "./Icon.svelte";

	type Props = HTMLButtonAttributes & {
		children: Snippet;
		size?: "sm" | "lg";
		tone?: "accent" | "danger";
		busy?: boolean;
		icon?: IconName;
		kbd?: string;
	};
	let { children, size = "sm", tone = "accent", busy = false, icon = "enter", kbd, type = "button", disabled, ...rest }: Props = $props();
</script>

<!-- Crisp editorial primary CTA echoing BestiaryJournal's solid action button -->
<button {type} class="primary {size} {tone}" aria-busy={busy} disabled={disabled || busy} use:press {...rest}>
	<span class="text">{@render children()}</span>
	<span class="tail" aria-hidden="true">
		{#if kbd}<kbd class="key">{kbd}</kbd>{/if}
		<span class="nest"><Icon name={icon} size={size === "lg" ? 17 : 13} /></span>
	</span>
</button>

<style>
	.primary {
		display: inline-flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		border: 1px solid transparent;
		border-radius: var(--tc-r-ctl);
		background: var(--tc-accent);
		color: var(--tc-on-accent);
		font-weight: 600;
		line-height: 1;
		white-space: nowrap;
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 24%),
			0 8px 22px -12px var(--tc-glow);
		transition:
			filter 140ms var(--tc-ease),
			box-shadow 180ms var(--tc-ease),
			opacity 140ms var(--tc-ease);
	}
	.primary:hover:not(:disabled) {
		filter: brightness(1.06);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 30%),
			0 12px 26px -10px var(--tc-glow);
	}
	.sm {
		height: 32px;
		padding: 0 10px 0 14px;
		font-size: 12.5px;
	}
	.lg {
		width: 100%;
		height: 48px;
		padding: 0 10px 0 20px;
		border-radius: 10px;
		font: 700 13.5px/1 var(--tc-font-display);
		letter-spacing: 0.04em;
	}
	.text {
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.tail {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		flex: none;
	}
	.key {
		display: inline-flex;
		align-items: center;
		height: 20px;
		padding: 0 6px;
		border-radius: 5px;
		border: 1px solid color-mix(in srgb, currentColor 24%, transparent);
		background: color-mix(in srgb, currentColor 10%, transparent);
		font: 500 9.5px/1 var(--tc-font-mono);
		letter-spacing: 0.06em;
		opacity: 0.85;
	}
	.nest {
		display: grid;
		place-items: center;
		flex: none;
		border-radius: 6px;
		background: color-mix(in srgb, currentColor 14%, transparent);
	}
	.sm .nest {
		width: 20px;
		height: 20px;
	}
	.lg .nest {
		width: 30px;
		height: 30px;
	}
	.danger {
		background: var(--tc-danger);
		color: #fcfaf5;
		box-shadow: inset 0 1px 0 rgb(255 255 255 / 20%);
	}
	:global(.tc-root[data-theme="dark"]) .danger {
		color: #0f1218;
	}
	.primary:disabled {
		opacity: 0.42;
		box-shadow: none;
		cursor: not-allowed;
	}
	.primary[aria-busy="true"] {
		opacity: 0.72;
		cursor: progress;
	}
</style>
