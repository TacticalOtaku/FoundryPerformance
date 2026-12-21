<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLAttributes } from "svelte/elements";

	type Props = HTMLAttributes<HTMLDivElement> & { children: Snippet; pad?: string; fill?: boolean };
	let { children, pad = "18px", fill = false, ...rest }: Props = $props();
</script>

<!-- Editorial archival card frame: crisp hairline border, deep obsidian/parchment surface, subtle top highlight -->
<div class="shell" class:fill {...rest}>
	<div class="core" style:padding={pad}>{@render children()}</div>
</div>

<style>
	.shell {
		min-width: 0;
		min-height: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: minmax(0, 1fr);
		border-radius: var(--tc-r-block);
		background: var(--tc-surface);
		border: 1px solid var(--tc-line-strong);
		box-shadow: var(--tc-raise);
		overflow: hidden;
	}
	.fill {
		height: 100%;
	}
	.core {
		min-width: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}
</style>
