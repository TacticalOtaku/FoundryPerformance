<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLInputAttributes } from "svelte/elements";

	type Props = Omit<HTMLInputAttributes, "value"> & {
		label: string;
		value?: string;
		error?: string | null;
		hint?: string;
		mono?: boolean;
		end?: Snippet;
	};
	let { label, value = $bindable(""), error = null, hint, mono = false, end, ...rest }: Props = $props();
	const id = $props.id();
	const note = $derived(error || hint ? `${id}-note` : undefined);
</script>

<div class="field">
	<label class="lbl" for={id}>{label}</label>
	<div class="row">
		<span class="cap" class:bad={Boolean(error)}>
			<input {id} class:mono bind:value aria-invalid={Boolean(error)} aria-describedby={note} {...rest} />
		</span>
		{#if end}{@render end()}{/if}
	</div>
	{#if error}<span class="note bad" id={note} role="alert">{error}</span>{:else if hint}<span class="note" id={note}>{hint}</span>{/if}
</div>

<style>
	.field {
		display: grid;
		gap: 7px;
		min-width: 0;
	}
	.lbl {
		font: 600 10.5px/1.2 var(--tc-font-mono);
		color: var(--tc-eyebrow);
		letter-spacing: 0.11em;
		text-transform: uppercase;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 8px;
		min-width: 0;
	}
	.cap {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		height: 36px;
		padding: 0 12px;
		border: 1px solid var(--tc-line-strong);
		border-radius: var(--tc-r-ctl);
		background: var(--tc-control-bg);
		transition:
			border-color 140ms var(--tc-ease),
			background-color 140ms var(--tc-ease);
	}
	.cap:hover {
		background: var(--tc-control-hover);
	}
	.cap:focus-within {
		border-color: var(--tc-focus-border);
		background: var(--tc-elevated);
	}
	.cap.bad {
		border-color: color-mix(in srgb, var(--tc-danger) 70%, transparent);
	}
	input {
		flex: 1;
		min-width: 0;
		padding: 0;
		border: 0;
		background: none;
		outline: none;
		font-size: 13px;
		color: var(--tc-ink);
	}
	input:focus-visible {
		outline: none;
	}
	input::placeholder {
		color: var(--tc-muted);
		opacity: 0.72;
	}
	input:disabled {
		opacity: 0.5;
	}
	.mono {
		font-family: var(--tc-font-mono);
		font-size: 12.5px;
	}
	.note {
		font: 400 11.5px/1.35 var(--tc-font-mono);
		color: var(--tc-muted);
	}
	.note.bad {
		color: var(--tc-danger);
	}
</style>
