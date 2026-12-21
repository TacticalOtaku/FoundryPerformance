<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";
	import type { TipData } from "../../lib/tips";
	import { tip as tooltip } from "../../lib/tooltip.svelte";

	type Props = HTMLAttributes<HTMLElement> & { children: Snippet; button?: boolean; on?: boolean; tip?: TipData };
	let { children, button = false, on = false, tip, ...rest }: Props = $props();
</script>

<svelte:element
	this={button ? "button" : "span"}
	type={button ? "button" : undefined}
	class="chip"
	class:on
	{@attach tooltip(() => tip)}
	{...rest}
>
	{@render children()}
</svelte:element>

<style>
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		height: 21px;
		padding: 0 7px;
		flex: none;
		border: 1px solid var(--tc-line-strong);
		border-radius: 5px;
		background: var(--tc-control-bg);
		color: var(--tc-muted);
		font: 500 10.5px/1 var(--tc-font-mono);
		white-space: nowrap;
		transition:
			color 130ms var(--tc-ease),
			background-color 130ms var(--tc-ease),
			border-color 130ms var(--tc-ease);
	}
	button.chip:hover {
		color: var(--tc-ink);
		background: var(--tc-control-hover);
		border-color: var(--tc-focus-border);
	}
	.on {
		background: var(--tc-accent-soft);
		border-color: color-mix(in srgb, var(--tc-accent) 42%, transparent);
		color: var(--tc-accent-text);
	}
</style>
