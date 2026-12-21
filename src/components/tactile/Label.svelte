<script lang="ts">
	import type { Snippet } from "svelte";

	let { children, modified = false, id }: { children: Snippet; modified?: boolean; id?: string } = $props();
</script>

<span class="lbl" {id}>{@render children()}{#if modified}<i class="mod" aria-hidden="true"></i>{/if}</span>

<style>
	.lbl {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		white-space: nowrap;
		font: 600 10.5px/1.2 var(--tc-font-mono);
		color: var(--tc-eyebrow);
		letter-spacing: 0.11em;
		text-transform: uppercase;
	}
	.mod {
		width: 6px;
		height: 6px;
		border-radius: 99px;
		background: var(--tc-accent);
	}
</style>
