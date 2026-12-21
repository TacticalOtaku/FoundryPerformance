<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLButtonAttributes } from "svelte/elements";
	import { press } from "../../lib/motion";
	import type { TipData } from "../../lib/tips";
	import { tip as tooltip } from "../../lib/tooltip.svelte";

	type Props = HTMLButtonAttributes & { label: string; children: Snippet; size?: 28 | 30; on?: boolean; danger?: boolean; tip?: TipData };
	let { label, children, size = 28, on = false, danger = false, tip, ...rest }: Props = $props();
</script>

<button
	type="button"
	class="ib"
	class:on
	class:danger
	style:--s={`${size}px`}
	aria-label={label}
	aria-pressed={on ? true : undefined}
	use:press
	{@attach tooltip(() => tip)}
	{...rest}
>
	{@render children()}
</button>

<style>
	.ib {
		width: var(--s);
		height: var(--s);
		display: grid;
		place-items: center;
		flex: none;
		border: 1px solid transparent;
		border-radius: 7px;
		color: var(--tc-muted);
		transition:
			color 130ms var(--tc-ease),
			background-color 130ms var(--tc-ease),
			border-color 130ms var(--tc-ease);
	}
	.ib:hover:not(:disabled) {
		color: var(--tc-ink);
		background: var(--tc-hover);
		border-color: var(--tc-line);
	}
	.on {
		color: var(--tc-ink);
		background: var(--tc-control-hover);
		border-color: var(--tc-line-strong);
	}
	.danger:hover:not(:disabled) {
		color: var(--tc-danger);
		background: color-mix(in srgb, var(--tc-danger) 12%, transparent);
		border-color: color-mix(in srgb, var(--tc-danger) 28%, transparent);
	}
	.ib:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}
</style>
