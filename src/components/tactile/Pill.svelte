<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { TipData } from "../../lib/tips";
	import { tip as tooltip } from "../../lib/tooltip.svelte";

	type Props = HTMLAttributes<HTMLElement> & {
		children: Snippet;
		tone?: "accent" | "plain" | "warn" | "good" | "danger";
		button?: boolean;
		tip?: TipData;
	};
	let { children, tone = "accent", button = false, tip, ...rest }: Props = $props();
</script>

<svelte:element
	this={button ? "button" : "span"}
	type={button ? "button" : undefined}
	class="pill {tone}"
	{@attach tooltip(() => tip)}
	{...rest}
>
	{@render children()}
</svelte:element>

<style>
	.pill {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		height: 20px;
		padding: 0 8px;
		flex: none;
		border: 1px solid transparent;
		border-radius: var(--tc-r-pill);
		font: 600 10px/1 var(--tc-font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		white-space: nowrap;
	}
	.accent {
		background: var(--tc-accent-soft);
		border-color: color-mix(in srgb, var(--tc-accent) 36%, transparent);
		color: var(--tc-accent-text);
	}
	.plain {
		background: var(--tc-control-bg);
		border-color: var(--tc-line-strong);
		color: var(--tc-muted);
	}
	.warn {
		background: color-mix(in srgb, var(--tc-warning) 13%, transparent);
		border-color: color-mix(in srgb, var(--tc-warning) 34%, transparent);
		color: var(--tc-warning);
	}
	.good {
		background: color-mix(in srgb, var(--tc-good) 13%, transparent);
		border-color: color-mix(in srgb, var(--tc-good) 34%, transparent);
		color: var(--tc-good);
	}
	.danger {
		background: color-mix(in srgb, var(--tc-danger) 13%, transparent);
		border-color: color-mix(in srgb, var(--tc-danger) 34%, transparent);
		color: var(--tc-danger);
	}
	button.pill {
		height: 22px;
		padding: 0 9px;
		transition:
			background-color 140ms var(--tc-ease),
			border-color 140ms var(--tc-ease),
			filter 140ms var(--tc-ease);
	}
	button.pill:hover {
		filter: brightness(1.08);
		border-color: var(--tc-focus-border);
	}
</style>
