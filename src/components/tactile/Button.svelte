<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLButtonAttributes } from "svelte/elements";
	import { press } from "../../lib/motion";
	import type { TipData } from "../../lib/tips";
	import { tip as tooltip } from "../../lib/tooltip.svelte";

	type Props = HTMLButtonAttributes & { children: Snippet; danger?: boolean; armed?: boolean; tip?: TipData };
	let { children, danger = false, armed = false, tip, type = "button", ...rest }: Props = $props();
</script>

<button {type} class="btn" class:danger class:armed use:press {@attach tooltip(() => tip)} {...rest}>{@render children()}</button>

<style>
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
		height: 32px;
		padding: 0 13px;
		border: 1px solid var(--tc-line-strong);
		border-radius: var(--tc-r-ctl);
		background: var(--tc-control-bg);
		color: var(--tc-ink);
		font-size: 12.5px;
		font-weight: 500;
		line-height: 1;
		white-space: nowrap;
		transition:
			background-color 140ms var(--tc-ease),
			border-color 140ms var(--tc-ease),
			color 140ms var(--tc-ease);
	}
	.btn:hover:not(:disabled) {
		background: var(--tc-control-hover);
		border-color: var(--tc-focus-border);
	}
	.danger:not(:disabled) {
		color: var(--tc-danger);
		border-color: color-mix(in srgb, var(--tc-danger) 30%, transparent);
		background: color-mix(in srgb, var(--tc-danger) 6%, transparent);
	}
	.danger:hover:not(:disabled),
	.armed {
		color: var(--tc-danger);
		border-color: color-mix(in srgb, var(--tc-danger) 50%, transparent);
		background: color-mix(in srgb, var(--tc-danger) 12%, transparent);
	}
	.btn:disabled {
		opacity: 0.42;
		cursor: not-allowed;
	}
	.btn[aria-busy="true"] {
		cursor: progress;
	}
</style>
