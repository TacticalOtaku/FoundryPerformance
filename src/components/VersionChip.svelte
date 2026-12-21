<script lang="ts">
	import { notesFor } from "../lib/changelog";
	import { t } from "../lib/i18n.svelte";
	import { app } from "../lib/store.svelte";
	import Chip from "./tactile/Chip.svelte";
	import Icon from "./tactile/Icon.svelte";
	import Pill from "./tactile/Pill.svelte";

	let { version }: { version: string } = $props();

	// Lazy-load CHANGELOG.md only on first hover/focus to keep initial bundle lean
	let rawChangelog = $state<string | null>(null);
	let loadingNotes = false;
	function ensureNotes() {
		if (rawChangelog !== null || loadingNotes) return;
		loadingNotes = true;
		void import("../../CHANGELOG.md?raw")
			.then((m) => (rawChangelog = m.default))
			.catch(() => (rawChangelog = ""));
	}

	const notes = $derived(rawChangelog ? notesFor(rawChangelog, version) : null);
	const check = $derived(app.updateCheck);
	const status = $derived(
		check === "idle"
			? ""
			: check === "available" && app.update
				? t("update.state.available", { version: app.update.version })
				: t(`update.state.${check}`)
	);
</script>

<Chip
	button
	aria-label={`v${version} — ${t("update.check")}`}
	aria-busy={check === "checking"}
	onpointerenter={ensureNotes}
	onfocus={ensureNotes}
	onclick={() => app.checkUpdate(true)}
	tip={{
		title: t("version.notesTitle", { version }),
		body: notes ? t("update.checkHint") : rawChangelog === null ? t("update.checkHint") : `${t("version.noNotes")} ${t("update.checkHint")}`,
		lines: notes ?? undefined
	}}
>
	{#if check === "checking"}<Icon name="refresh" size={11} spin />{/if}
	v{version}
</Chip>
{#if status}<Pill tone={check === "failed" ? "warn" : check === "available" ? "accent" : "plain"} role="status">{status}</Pill>{/if}
