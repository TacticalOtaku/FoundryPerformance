<script lang="ts">
	import { reduceMotion, TACTILE } from "../../lib/motion";

	type Props = { value: number; ghost?: number | null; stops?: number[]; label?: string; animate?: boolean };
	let { value, ghost = null, stops = [], label, animate = true }: Props = $props();

	const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
	const scaleX = (v: number) => `scaleX(${clamp01(v)})`;

	/** Compositor-only scaleX transition (zero layout reflow vs animating width). */
	function fill(el: HTMLElement, v: number) {
		let cur = clamp01(v);
		return {
			update(nextRaw: number) {
				const next = clamp01(nextRaw);
				if (Math.abs(next - cur) < 0.0005) return;
				const from = `scaleX(${cur})`;
				cur = next;
				if (animate && !reduceMotion()) {
					el.animate([{ transform: from }, { transform: `scaleX(${next})` }], { duration: 280, easing: TACTILE });
				}
			}
		};
	}
</script>

<div
	class="band"
	role={label ? "meter" : undefined}
	aria-label={label}
	aria-valuemin={label ? 0 : undefined}
	aria-valuemax={label ? 100 : undefined}
	aria-valuenow={label ? Math.round(clamp01(value) * 100) : undefined}
>
	{#if ghost !== null}<span class="ghost" style:transform={scaleX(ghost)}></span>{/if}
	<span class="fill" style:transform={scaleX(value)} use:fill={value}></span>
	{#each stops as s (s)}<span class="stop" style:left={`${clamp01(s) * 100}%`}></span>{/each}
</div>

<style>
	.band {
		position: relative;
		height: 4px;
		overflow: hidden;
		border-radius: 99px;
		background: var(--tc-line-strong);
	}
	.fill,
	.ghost {
		position: absolute;
		inset: 0;
		transform-origin: left center;
		border-radius: 99px;
		background: var(--tc-accent);
	}
	.ghost {
		background: var(--tc-muted);
		opacity: 0.3;
	}
	.stop {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 1.5px;
		margin-left: -0.75px;
		background: var(--tc-surface);
	}
</style>
