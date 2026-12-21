<script lang="ts">
	import type { TipData } from "../../lib/tips";
	import { tip as tooltip } from "../../lib/tooltip.svelte";
	import Band from "./Band.svelte";
	import Chip from "./Chip.svelte";
	import Label from "./Label.svelte";
	import Ticks from "./Ticks.svelte";

	type Props = {
		label: string;
		value: number;
		min: number;
		max: number;
		step: number;
		format: (v: number) => string;
		onchange: (v: number) => void;
		modified?: boolean;
		tip?: TipData;
		ticks?: number[];
		presets?: number[];
		editable?: boolean;
		inputLabel?: string;
	};
	let {
		label,
		value,
		min,
		max,
		step,
		format,
		onchange,
		modified = false,
		tip,
		ticks = [],
		presets = [],
		editable = false,
		inputLabel = ""
	}: Props = $props();

	const id = $props.id();
	let live = $derived(value);
	const frac = (v: number) => (v - min) / (max - min);
	const clamp = (v: number) => Math.min(max, Math.max(min, +(min + Math.round((v - min) / step) * step).toFixed(6)));

	function commitTyped(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const n = Number(input.value);
		if (!Number.isFinite(n) || input.value.trim() === "") {
			input.value = String(live);
			return;
		}
		live = Math.min(max, Math.max(min, Math.round(n)));
		input.value = String(live);
		onchange(live);
	}
</script>

<div class="slider" {@attach tooltip(() => tip)}>
	<div class="head">
		<Label {modified} id={`${id}-l`}>{label}</Label>
		{#if editable}
			<input
				class="readout"
				type="number"
				inputmode="numeric"
				{min}
				{max}
				value={live}
				aria-label={inputLabel || label}
				onchange={commitTyped}
				onkeydown={(e) => e.key === "Enter" && e.currentTarget.blur()}
			/>
		{:else}
			<span class="val">{format(live)}</span>
		{/if}
	</div>
	<div class="track">
		<Band value={frac(live)} animate={false} />
		<span class="thumb" style:left={`${frac(live) * 100}%`} aria-hidden="true"></span>
		<input
			type="range"
			{min}
			{max}
			{step}
			value={live}
			aria-labelledby={`${id}-l`}
			aria-valuetext={format(live)}
			oninput={(e) => (live = Number(e.currentTarget.value))}
			onchange={(e) => onchange(clamp(Number(e.currentTarget.value)))}
		/>
	</div>
	{#if ticks.length}<Ticks items={ticks.map((v) => ({ at: frac(v), label: String(v) }))} />{/if}
	{#if presets.length}
		<div class="presets">
			{#each presets as p (p)}
				<Chip
					button
					on={live === p}
					onclick={() => {
						live = p;
						onchange(p);
					}}>{p}</Chip
				>
			{/each}
		</div>
	{/if}
</div>

<style>
	.slider {
		display: grid;
		gap: 8px;
		min-width: 0;
	}
	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		min-height: 24px;
	}
	.val,
	.readout {
		font: 600 12.5px/1 var(--tc-font-mono);
		color: var(--tc-ink);
	}
	.readout {
		width: 60px;
		height: 24px;
		padding: 0 8px;
		border: 1px solid var(--tc-line-strong);
		border-radius: 6px;
		background: var(--tc-control-bg);
		text-align: right;
	}
	.readout:focus-visible {
		border-color: var(--tc-focus-border);
		outline: none;
	}
	.track {
		position: relative;
		display: grid;
		align-items: center;
		height: 16px;
	}
	.thumb {
		position: absolute;
		top: 1px;
		width: 14px;
		height: 14px;
		margin-left: -7px;
		border-radius: 99px;
		background: var(--tc-ink);
		border: 2px solid var(--tc-surface);
		box-shadow: 0 1px 4px rgb(0 0 0 / 35%);
		pointer-events: none;
		transition: transform 110ms var(--tc-ease);
	}
	.track:hover .thumb {
		transform: scale(1.12);
	}
	input[type="range"] {
		position: absolute;
		inset: 0;
		width: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.track:has(input:focus-visible) .thumb {
		outline: 2px solid var(--tc-focus-border);
		outline-offset: 2px;
	}
	.presets {
		display: flex;
		gap: 5px;
	}
</style>
