<script lang="ts">
	import type { TipData } from "../../lib/tips";
	import { tip as tooltip } from "../../lib/tooltip.svelte";

	type Props = {
		label: string;
		checked: boolean;
		onchange: (v: boolean) => void;
		modified?: boolean;
		tip?: TipData;
		danger?: boolean;
		disabled?: boolean;
	};
	let { label, checked, onchange, modified = false, tip, danger = false, disabled = false }: Props = $props();
</script>

<!-- Clean editorial hairline switch -->
<button
	type="button"
	class="tg"
	class:danger
	role="switch"
	aria-checked={checked}
	{disabled}
	{@attach tooltip(() => tip)}
	onclick={() => onchange(!checked)}
>
	<span class="text">{label}{#if modified}<i class="mod" aria-hidden="true"></i>{/if}</span>
	<span class="track" class:on={checked} aria-hidden="true"><span class="puck"></span></span>
</button>

<style>
	.tg {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		width: 100%;
		min-height: 36px;
		padding: 4px 2px;
		border-radius: 7px;
		text-align: left;
		font-size: 13px;
		transition: background-color 120ms var(--tc-ease);
	}
	.tg:hover:not(:disabled) {
		background: var(--tc-hover);
	}
	.text {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		min-width: 0;
		padding-left: 4px;
	}
	.mod {
		width: 6px;
		height: 6px;
		flex: none;
		border-radius: 99px;
		background: var(--tc-accent);
	}
	.track {
		position: relative;
		flex: none;
		width: 34px;
		height: 19px;
		border: 1px solid var(--tc-line-strong);
		border-radius: 99px;
		background: var(--tc-control-bg);
		transition:
			background-color 180ms var(--tc-ease),
			border-color 180ms var(--tc-ease);
	}
	.puck {
		position: absolute;
		top: 2px;
		left: 2px;
		width: 13px;
		height: 13px;
		border-radius: 99px;
		background: var(--tc-muted);
		transition:
			transform 180ms var(--tc-ease),
			background-color 180ms var(--tc-ease);
	}
	.on {
		background: var(--tc-accent);
		border-color: var(--tc-accent);
	}
	.on .puck {
		transform: translateX(15px);
		background: var(--tc-on-accent);
	}
	.danger .on {
		background: var(--tc-danger);
		border-color: var(--tc-danger);
	}
	.tg:disabled {
		opacity: 0.42;
		cursor: not-allowed;
	}
</style>
