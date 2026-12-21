<script lang="ts" module>
	export type IconName =
		| "app"
		| "chip"
		| "sliders"
		| "minimize"
		| "maximize"
		| "restore"
		| "close"
		| "edit"
		| "plus"
		| "clock"
		| "enter"
		| "back"
		| "refresh"
		| "folder"
		| "trash"
		| "search"
		| "check"
		| "chevronDown"
		| "warning"
		| "shield"
		| "users"
		| "download"
		| "rotateLeft"
		| "external"
		| "copy";

	/** Crisp monoline editorial icons on a 16×16 grid matching BestiaryJournal's thin aesthetic. */
	const PATHS: Record<IconName, string> = {
		app: "M8 1.8L13.4 4.9v6.2L8 14.2 2.6 11.1V4.9zM5.6 10.1L8 5.6l2.4 4.5z",
		chip: "M5.25 4h5.5A1.25 1.25 0 0 1 12 5.25v5.5A1.25 1.25 0 0 1 10.75 12h-5.5A1.25 1.25 0 0 1 4 10.75v-5.5A1.25 1.25 0 0 1 5.25 4zM6.5 6.5h3v3h-3zM6 1.75V4M10 1.75V4M6 12v2.25M10 12v2.25M1.75 6H4M1.75 10H4M12 6h2.25M12 10h2.25",
		sliders: "M2.5 4.75h5.75M11.75 4.75h1.75M2.5 11.25h1.75M7.75 11.25h5.75M10 3.25a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3M6 9.75a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3",
		minimize: "M3.75 8h8.5",
		maximize: "M4.5 4.5h7v7h-7z",
		restore: "M5.75 4h6.25v6.25M4 6h6.25v6H4z",
		close: "M4.25 4.25l7.5 7.5M11.75 4.25l-7.5 7.5",
		edit: "M10.75 2.5l2.75 2.75L5.75 13H3v-2.75zM9.25 4l2.75 2.75",
		plus: "M8 3.25v9.5M3.25 8h9.5",
		clock: "M13.25 8a5.25 5.25 0 1 1-10.5 0a5.25 5.25 0 1 1 10.5 0M8 5v3.25l2 1.25",
		enter: "M12.5 3.75v3.75a1.75 1.75 0 0 1-1.75 1.75H3.5M6.25 6.5L3.5 9.25 6.25 12",
		back: "M9.75 3.5L5.25 8l4.5 4.5",
		refresh: "M12.9 8.75A4.95 4.95 0 1 1 11.4 4.3M12.4 1.9v3h-3",
		folder: "M2.25 4.5A1.25 1.25 0 0 1 3.5 3.25h2.7l1.35 1.5h4.95A1.25 1.25 0 0 1 13.75 6v5.5a1.25 1.25 0 0 1-1.25 1.25h-9A1.25 1.25 0 0 1 2.25 11.5z",
		trash: "M3 4.5h10M6.25 4.5V3h3.5v1.5M4.5 4.5l.65 8.5h5.7l.65-8.5M6.75 7.25v3.5M9.25 7.25v3.5",
		search: "M7.25 2.75a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9M10.6 10.6l2.65 2.65",
		check: "M3.25 8.5l3 3 6.5-6.75",
		chevronDown: "M4.25 6.25L8 10l3.75-3.75",
		warning: "M8 2.4L13.9 13H2.1zM8 6.25v3.25M8 11.35h.01",
		shield: "M8 2L13 4v4c0 3.1-2.1 5.2-5 6.2C5.1 13.2 3 11.1 3 8V4zM6 8.25l1.4 1.4L10.25 6.8",
		users: "M6.2 7.5a2.1 2.1 0 1 0 0-4.2a2.1 2.1 0 1 0 0 4.2M2.5 13c0-2 1.6-3.3 3.7-3.3s3.7 1.3 3.7 3.3M10.7 4.2a1.75 1.75 0 0 1 0 3.4M13.5 13c0-1.6-1-2.8-2.5-3.1",
		download: "M8 2.75v7.5M5 7.5l3 3 3-3M3 13h10",
		rotateLeft: "M3.2 6.8A5 5 0 1 1 4.8 11.9M3 3.5v3.4h3.4",
		external: "M9.5 2.75h3.75V6.5M13.25 2.75L7.5 8.5M12.25 9.25v3a1 1 0 0 1-1 1H3.75a1 1 0 0 1-1-1V4.75a1 1 0 0 1 1-1h3",
		copy: "M5.75 5.75h6.5a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-6.5a1 1 0 0 1-1-1v-6.5a1 1 0 0 1 1-1zM3.25 10.25h-0.5a1 1 0 0 1-1-1v-6.5a1 1 0 0 1 1-1h6.5a1 1 0 0 1 1 1v0.5"
	};
</script>

<script lang="ts">
	let { name, size = 15, spin = false }: { name: IconName; size?: number; spin?: boolean } = $props();
</script>

<svg class={["ic", { spin }]} viewBox="0 0 16 16" width={size} height={size} aria-hidden="true">
	<path d={PATHS[name]} />
</svg>

<style>
	.ic {
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.45;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.spin {
		animation: fp-ic-spin 900ms linear infinite;
	}
	@keyframes fp-ic-spin {
		to {
			transform: rotate(360deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.spin {
			animation: none;
		}
	}
</style>
