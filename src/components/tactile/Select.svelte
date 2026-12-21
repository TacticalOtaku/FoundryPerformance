<script lang="ts" generics="T extends string | number">
	import type { TipData } from "../../lib/tips";
	import { tip as tooltip } from "../../lib/tooltip.svelte";
	import Icon from "./Icon.svelte";
	import Label from "./Label.svelte";

	type Props = {
		label: string;
		options: { value: T; label: string }[];
		value: T;
		onchange: (v: T) => void;
		tip?: TipData;
		disabled?: boolean;
	};
	let { label, options, value, onchange, tip, disabled = false }: Props = $props();

	const id = $props.id();
	let open = $state(false);
	let wrapEl = $state<HTMLDivElement>();
	let triggerEl = $state<HTMLButtonElement>();

	const selected = $derived(options.find((o) => o.value === value) ?? options[0]);

	function choose(v: T) {
		const changed = v !== value;
		open = false;
		if (changed) onchange(v);
		triggerEl?.focus();
	}

	function onPointerDown(e: PointerEvent) {
		if (open && wrapEl && !wrapEl.contains(e.target as Node)) open = false;
	}

	function onKey(e: KeyboardEvent) {
		if (e.key === "Escape" && open) {
			e.preventDefault();
			e.stopPropagation();
			open = false;
			triggerEl?.focus();
			return;
		}
		if (!options.length) return;
		const idx = Math.max(0, options.findIndex((o) => o.value === value));
		if (e.key === "ArrowDown") {
			e.preventDefault();
			if (!open) {
				open = true;
				return;
			}
			onchange(options[(idx + 1) % options.length].value);
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			if (!open) {
				open = true;
				return;
			}
			onchange(options[(idx - 1 + options.length) % options.length].value);
		} else if ((e.key === "Enter" || e.key === " ") && open) {
			e.preventDefault();
			open = false;
		}
	}
</script>

<svelte:window onpointerdown={onPointerDown} />

<!-- Custom archival dropdown inspired by BestiaryJournal's SortSelect -->
<div bind:this={wrapEl} class="sel" {@attach tooltip(() => tip)}>
	<Label id={`${id}-lbl`}>{label}</Label>
	<div class="box">
		<button
			bind:this={triggerEl}
			type="button"
			class={["trigger", { "is-open": open }]}
			{disabled}
			aria-labelledby={`${id}-lbl`}
			aria-haspopup="listbox"
			aria-expanded={open}
			onkeydown={onKey}
			onclick={() => !disabled && (open = !open)}
		>
			<span class="val">{selected?.label ?? ""}</span>
			<span class={["chev", { "is-open": open }]} aria-hidden="true"><Icon name="chevronDown" size={13} /></span>
		</button>

		{#if open}
			<div class="menu" role="listbox" aria-labelledby={`${id}-lbl`} tabindex="-1" onkeydown={onKey}>
				{#each options as o (o.value)}
					{@const isSel = o.value === value}
					<button type="button" role="option" aria-selected={isSel} class={["opt", { "is-selected": isSel }]} onclick={() => choose(o.value)}>
						<span class="opt-lbl">{o.label}</span>
						{#if isSel}<span class="chk" aria-hidden="true"><Icon name="check" size={13} /></span>{/if}
					</button>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	@keyframes fp-menu-in {
		from {
			opacity: 0;
			transform: translateY(-4px) scale(0.985);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.sel {
		display: grid;
		gap: 8px;
		min-width: 0;
	}
	.box {
		position: relative;
	}
	.trigger {
		width: 100%;
		height: 36px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: 0 11px 0 12px;
		border: 1px solid var(--tc-line-strong);
		border-radius: var(--tc-r-ctl);
		background: var(--tc-control-bg);
		color: var(--tc-ink);
		font-size: 12.5px;
		font-weight: 500;
		line-height: 1;
		text-align: left;
		transition:
			background-color 140ms var(--tc-ease),
			border-color 140ms var(--tc-ease);
	}
	.trigger:hover:not(:disabled) {
		background: var(--tc-control-hover);
	}
	.trigger.is-open {
		background: var(--tc-elevated);
		border-color: var(--tc-focus-border);
	}
	.trigger:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}
	.val {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.chev {
		display: inline-flex;
		color: var(--tc-muted);
		transition: transform 150ms var(--tc-ease);
	}
	.chev.is-open {
		transform: rotate(180deg);
	}
	.menu {
		position: absolute;
		top: calc(100% + 5px);
		left: 0;
		right: 0;
		z-index: 60;
		max-height: 240px;
		overflow-y: auto;
		padding: 5px;
		border: 1px solid var(--tc-line-strong);
		border-radius: 10px;
		background: var(--tc-menu-bg);
		backdrop-filter: blur(12px);
		box-shadow: var(--tc-popover);
		animation: fp-menu-in 120ms var(--tc-ease);
	}
	.opt {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		width: 100%;
		height: 30px;
		padding: 0 9px;
		border-radius: 7px;
		color: var(--tc-ink);
		font-size: 12.5px;
		font-weight: 500;
		text-align: left;
		transition: background-color 110ms ease;
	}
	.opt:hover,
	.opt:focus-visible {
		background: var(--tc-hover);
	}
	.opt.is-selected {
		background: var(--tc-elevated);
		font-weight: 600;
	}
	.opt-lbl {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.chk {
		display: inline-flex;
		color: var(--tc-accent-text);
	}
	@media (prefers-reduced-motion: reduce) {
		.menu {
			animation: none;
		}
	}
</style>
