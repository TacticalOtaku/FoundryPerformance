<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	type Props = HTMLAttributes<HTMLDivElement> & { children: Snippet; pad?: string; fill?: boolean; scroll?: boolean };
	let { children, pad = "8px", fill = false, scroll = false, ...rest }: Props = $props();
</script>

<!-- Sunken hairline list container matching BestiaryJournal's flat editorial panels -->
<div class="tray" class:fill class:scroll style:padding={pad} {...rest}>{@render children()}</div>

<style>
	.tray {
		min-width: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
		border-radius: var(--tc-r-block);
		background: var(--tc-surface);
		border: 1px solid var(--tc-line);
		box-shadow: inset 0 1px 0 rgb(255 255 255 / 3%);
	}
	.fill {
		height: 100%;
	}
	.scroll {
		overflow-y: auto;
	}
</style>
