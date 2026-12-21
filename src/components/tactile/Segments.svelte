<script lang="ts" module>
	export interface SegOption<V> {
		value: V;
		label: string;
		/** Short label for inactive segment; active segment uses full label. */
		short?: string;
		/** Arrow keys skip this option (mouse/pointer only). */
		arrowSkip?: boolean;
		disabled?: boolean;
	}
</script>

<script lang="ts" generics="T extends string | number">
	import { nextIndex } from "../../lib/radio";
	import type { TipData } from "../../lib/tips";
	import { tip as tooltip } from "../../lib/tooltip.svelte";
	import Label from "./Label.svelte";

	type Props = {
		label: string;
		options: SegOption<T>[];
		value: T;
		onchange: (v: T) => void;
		showLabel?: boolean;
		modified?: boolean;
		tip?: TipData;
	};
	let { label, options, value, onchange, showLabel = true, modified = false, tip }: Props = $props();

	const btns: HTMLButtonElement[] = [];
	const current = $derived(options.findIndex((o) => o.value === value));
	const focusable = $derived(current >= 0 ? current : options.findIndex((o) => !o.disabled));
	const wide = $derived(options.some((o) => o.short));

	function onkey(e: KeyboardEvent, i: number) {
		const n = nextIndex(i, e.key, options.map((o) => !o.disabled && !o.arrowSkip));
		if (n === null) return;
		e.preventDefault();
		onchange(options[n].value);
		btns[n]?.focus();
	}
</script>

<div class="wrap" {@attach tooltip(() => tip)}>
	{#if showLabel}<Label {modified}>{label}</Label>{/if}
	<div class="segs" class:wide role="radiogroup" aria-label={label}>
		{#each options as o, i (o.value)}
			<button
				type="button"
				class="seg"
				class:on={i === current}
				role="radio"
				aria-checked={i === current}
				tabindex={i === focusable ? 0 : -1}
				disabled={o.disabled}
				bind:this={btns[i]}
				onclick={() => onchange(o.value)}
				onkeydown={(e) => onkey(e, i)}
			>
				{i === current || !o.short ? o.label : o.short}
			</button>
		{/each}
	</div>
</div>

<style>
	.wrap {
		display: grid;
		gap: 8px;
		min-width: 0;
	}
	.segs {
		display: flex;
		gap: 3px;
		min-width: 0;
		padding: 3px;
		border: 1px solid var(--tc-line-strong);
		border-radius: var(--tc-r-ctl);
		background: var(--tc-control-bg);
	}
	.seg {
		flex: 1 1 0;
		min-width: 0;
		height: 28px;
		padding: 0 10px;
		overflow: hidden;
		border: 1px solid transparent;
		border-radius: 6px;
		color: var(--tc-muted);
		font-size: 12.5px;
		font-weight: 500;
		line-height: 1;
		white-space: nowrap;
		text-overflow: ellipsis;
		transition:
			color 140ms var(--tc-ease),
			background-color 160ms var(--tc-ease),
			border-color 160ms var(--tc-ease);
	}
	.seg:hover:not(:disabled):not(.on) {
		color: var(--tc-ink);
		background: var(--tc-hover);
	}
	.seg.on {
		background: var(--tc-elevated);
		border-color: var(--tc-line-strong);
		color: var(--tc-ink);
		font-weight: 600;
		box-shadow: inset 0 1px 0 rgb(255 255 255 / 6%);
	}
	.seg:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}
	.wide .seg {
		font: 500 11px/1 var(--tc-font-mono);
		letter-spacing: 0.06em;
	}
	.wide .seg.on {
		flex: 1.65 1 0;
		background: var(--tc-accent-soft);
		border-color: color-mix(in srgb, var(--tc-accent) 42%, transparent);
		color: var(--tc-ink);
		font: 600 12.5px/1 var(--tc-font-ui);
		letter-spacing: 0;
	}
</style>
