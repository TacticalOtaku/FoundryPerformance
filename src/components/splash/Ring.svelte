<script lang="ts">
	import type { RingMode } from "../../lib/splash";

	let { mode, pct = 0, label }: { mode: RingMode; pct?: number; label: string } = $props();

	const C = 2 * Math.PI * 52;
	const dash = $derived(
		mode === "progress"
			? `${(C * Math.min(100, Math.max(0, pct))) / 100} ${C}`
			: mode === "spin"
				? `${C * 0.24} ${C}`
				: mode === "muted"
					? "3 9"
					: "none"
	);
	const bar = $derived(mode === "progress");
</script>

<!-- Crisp editorial gauge ring matching app-icon.svg (zero SVG blur filters for fast software/low-GPU rendering) -->
<div
	class="ring {mode}"
	role={bar ? "progressbar" : undefined}
	aria-label={bar ? label : undefined}
	aria-valuemin={bar ? 0 : undefined}
	aria-valuemax={bar ? 100 : undefined}
	aria-valuenow={bar ? pct : undefined}
	aria-hidden={bar ? undefined : "true"}
>
	<svg viewBox="0 0 132 132" width="132" height="132">
		<!-- Subtle architectural ticks -->
		<g class="ticks">
			<line x1="66" y1="3" x2="66" y2="9" />
			<line x1="129" y1="66" x2="123" y2="66" />
			<line x1="66" y1="129" x2="66" y2="123" />
			<line x1="3" y1="66" x2="9" y2="66" />
		</g>
		<circle class="track" cx="66" cy="66" r="52" />
		<g class="arc-wrap">
			<circle class="arc" cx="66" cy="66" r="52" stroke-dasharray={dash} />
		</g>
		<circle class="plate" cx="66" cy="66" r="35" />
		<g class="emblem">
			<path d="M66 47L82.5 56.5v19L66 85 49.5 75.5v-19z" class="hex" />
			<path d="M58.5 72.5L66 59.5l7.5 13z" class="tri" />
		</g>
	</svg>
</div>

<style>
	.ring {
		width: 132px;
		height: 132px;
		flex: none;
	}
	svg {
		display: block;
		pointer-events: none;
	}
	.ticks line {
		stroke: var(--tc-line-strong);
		stroke-width: 1.5;
		stroke-linecap: round;
	}
	.track {
		fill: none;
		stroke: var(--tc-line-strong);
		stroke-width: 3;
	}
	.arc {
		fill: none;
		stroke: var(--tc-accent);
		stroke-width: 3.5;
		stroke-linecap: round;
		transition:
			stroke-dasharray 180ms var(--tc-ease),
			stroke 180ms var(--tc-ease);
	}
	.arc-wrap {
		transform-origin: 66px 66px;
		transform: rotate(-90deg);
	}
	.spin .arc-wrap {
		animation: fp-spin 1.15s linear infinite;
	}
	.breathe .arc {
		animation: fp-breathe 1.5s ease-in-out infinite;
	}
	.full .arc {
		stroke: var(--tc-good);
	}
	.muted .arc {
		stroke: var(--tc-muted);
		stroke-opacity: 0.55;
		stroke-linecap: butt;
	}
	.error .arc {
		stroke: var(--tc-danger);
	}
	.plate {
		fill: var(--tc-surface);
		stroke: var(--tc-line-strong);
		stroke-width: 1;
	}
	.hex {
		fill: none;
		stroke: var(--tc-ink);
		stroke-width: 2.2;
		stroke-linejoin: round;
	}
	.tri {
		fill: var(--tc-accent);
		transition: fill 180ms var(--tc-ease);
	}
	.full .tri {
		fill: var(--tc-good);
	}
	.muted .tri {
		fill: var(--tc-muted);
	}
	.error .tri {
		fill: var(--tc-danger);
	}
	@keyframes fp-spin {
		to {
			transform: rotate(270deg);
		}
	}
	@keyframes fp-breathe {
		50% {
			opacity: 0.4;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.spin .arc-wrap {
			animation: none;
		}
		.spin .arc {
			animation: fp-breathe 1.5s ease-in-out infinite;
		}
	}
</style>
