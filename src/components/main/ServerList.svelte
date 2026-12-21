<script lang="ts">
	import { t } from "../../lib/i18n.svelte";
	import { app } from "../../lib/store.svelte";
	import Icon from "../tactile/Icon.svelte";
	import IconButton from "../tactile/IconButton.svelte";
	import Label from "../tactile/Label.svelte";
	import Tray from "../tactile/Tray.svelte";

	const dto = $derived(app.dto!);
	let query = $state("");
	let searchEl = $state<HTMLInputElement>();

	const showSearch = $derived(dto.servers.length >= 3);
	const normalized = $derived(query.trim().toLocaleLowerCase());
	const visibleServers = $derived(
		normalized
			? dto.servers.filter((s) => s.name.toLocaleLowerCase().includes(normalized) || s.url.toLocaleLowerCase().includes(normalized))
			: dto.servers
	);
	const anyChecking = $derived(dto.servers.some((s) => app.probes[s.id] === "pending"));
	const canReorder = $derived(!normalized && dto.servers.length > 1);

	let draggedId = $state<string | null>(null);
	let dropTargetId = $state<string | null>(null);
	let dropPos = $state<"before" | "after">("before");

	function onDragStart(e: DragEvent, id: string) {
		if (!canReorder) return;
		draggedId = id;
		dropTargetId = null;
		if (e.dataTransfer) {
			e.dataTransfer.effectAllowed = "move";
			e.dataTransfer.setData("text/plain", id);
		}
	}

	function onDragOver(e: DragEvent, id: string) {
		if (!canReorder || !draggedId || draggedId === id) return;
		e.preventDefault();
		if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
		const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
		dropPos = e.clientY < rect.top + rect.height / 2 ? "before" : "after";
		dropTargetId = id;
	}

	function onDrop(e: DragEvent, id: string) {
		if (!canReorder || !draggedId || draggedId === id) return;
		e.preventDefault();
		const order = dto.servers.map((s) => s.id);
		const from = order.indexOf(draggedId);
		if (from >= 0) {
			order.splice(from, 1);
			const target = order.indexOf(id);
			if (target >= 0) {
				order.splice(dropPos === "after" ? target + 1 : target, 0, draggedId);
				void app.reorderServers(order);
			}
		}
		draggedId = null;
		dropTargetId = null;
	}

	function onDragEnd() {
		draggedId = null;
		dropTargetId = null;
	}

	function pick(e: MouseEvent, id: string, selected: boolean) {
		if (selected && e.detail === 0) void app.launch(e.shiftKey);
		else app.selectedId = id;
	}

	function onKey(e: KeyboardEvent) {
		if (!showSearch) return;
		const tag = (document.activeElement as HTMLElement | null)?.tagName;
		if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
			e.preventDefault();
			searchEl?.focus();
		} else if (e.key === "Escape" && query && document.activeElement === searchEl) {
			e.preventDefault();
			query = "";
			searchEl?.blur();
		}
	}
</script>

<svelte:window onkeydown={onKey} />

<Tray fill pad="0">
	<div class="head">
		<Label>{t("main.slots")} · {dto.servers.length}</Label>
		<span class="sp"></span>
		<IconButton label={t("main.refresh")} onclick={() => void app.probeAll()}>
			<Icon name="refresh" size={13} spin={anyChecking} />
		</IconButton>
		<IconButton label={t("main.addServer")} onclick={() => app.newSlot()}>
			<Icon name="plus" size={14} />
		</IconButton>
	</div>

	{#if showSearch}
		<div class="search-wrap">
			<label class="search">
				<Icon name="search" size={13} />
				<input
					bind:this={searchEl}
					type="search"
					bind:value={query}
					placeholder={t("main.searchPlaceholder")}
					aria-label={t("main.searchPlaceholder")}
				/>
				{#if query}
					<button type="button" class="clr" aria-label={t("main.searchClear")} onclick={() => { query = ""; searchEl?.focus(); }}>
						<Icon name="close" size={12} />
					</button>
				{:else}
					<kbd class="fp-kbd" aria-hidden="true">/</kbd>
				{/if}
			</label>
		</div>
	{/if}

	<div class="rows">
		{#each visibleServers as s (s.id)}
			{@const view = app.slotView(s)}
			{@const selected = s.id === app.selectedId}
			<div
				class={[
					"row",
					{
						on: selected,
						dragging: draggedId === s.id,
						"drop-before": dropTargetId === s.id && dropPos === "before",
						"drop-after": dropTargetId === s.id && dropPos === "after"
					}
				]}
				role="listitem"
				draggable={canReorder}
				ondragstart={(e) => onDragStart(e, s.id)}
				ondragover={(e) => onDragOver(e, s.id)}
				ondragleave={(e) => {
					if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node) && dropTargetId === s.id) dropTargetId = null;
				}}
				ondrop={(e) => onDrop(e, s.id)}
				ondragend={onDragEnd}
			>
				<button
					type="button"
					class="pick"
					aria-current={selected}
					onclick={(e) => pick(e, s.id, selected)}
					ondblclick={() => app.launch(false)}
				>
					<span
						class={["dot", view.tone, { hollow: view.status !== "running" && view.status !== "idle", pulse: view.status === "checking" }]}
						aria-hidden="true"
					></span>
					<span class="text">
						<span class="name">{s.name}</span>
						<span class="meta" class:bad={view.status === "stopped"}>
							{view.host} · {view.status === "stopped" || !view.run ? t(`status.${view.status}`) : `${view.run.fps} FPS`}
						</span>
					</span>
				</button>
				<span class="edit">
					<IconButton label={t("slot.editAria", { name: s.name })} onclick={() => app.editSlot(s)}>
						<Icon name="edit" size={13} />
					</IconButton>
				</span>
			</div>
		{:else}
			{#if normalized}
				<div class="empty">
					<p>{t("main.noMatches")}</p>
					<button type="button" class="ghost" onclick={() => (query = "")}>
						<Icon name="rotateLeft" size={12} />
						{t("main.resetSearch")}
					</button>
				</div>
			{:else}
				<button type="button" class="add-card" onclick={() => app.newSlot()}>
					<span class="add-ic" aria-hidden="true"><Icon name="plus" size={15} /></span>
					<span>{t("main.addServer")}</span>
				</button>
			{/if}
		{/each}

		{#if dto.servers.length > 0 && !normalized}
			<button type="button" class="add" onclick={() => app.newSlot()}>
				<Icon name="plus" size={13} />
				{t("main.addServer")}
			</button>
		{/if}
	</div>
</Tray>

<style>
	.head {
		display: flex;
		align-items: center;
		gap: 4px;
		padding: 10px 8px 8px 14px;
		border-bottom: 1px solid var(--tc-line);
	}
	.sp {
		flex: 1;
	}
	.search-wrap {
		padding: 8px 8px 4px;
	}
	.search {
		display: flex;
		align-items: center;
		gap: 7px;
		height: 30px;
		padding: 0 7px 0 9px;
		border: 1px solid var(--tc-line-strong);
		border-radius: 7px;
		background: var(--tc-control-bg);
		color: var(--tc-muted);
		transition:
			border-color 130ms var(--tc-ease),
			background-color 130ms var(--tc-ease);
	}
	.search:focus-within {
		border-color: var(--tc-focus-border);
		background: var(--tc-elevated);
	}
	.search input {
		flex: 1;
		min-width: 0;
		border: 0;
		background: none;
		outline: none;
		font-size: 12.5px;
		color: var(--tc-ink);
	}
	.search input::placeholder {
		color: var(--tc-muted);
	}
	.clr {
		width: 18px;
		height: 18px;
		display: grid;
		place-items: center;
		border-radius: 4px;
		color: var(--tc-muted);
	}
	.clr:hover {
		background: var(--tc-hover);
		color: var(--tc-ink);
	}
	.rows {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 8px;
	}
	.row {
		position: relative;
		border: 1px solid transparent;
		border-radius: var(--tc-r-row);
		background: transparent;
		transition:
			background-color 150ms var(--tc-ease),
			border-color 150ms var(--tc-ease),
			opacity 140ms var(--tc-ease);
	}
	.row.dragging {
		opacity: 0.48;
	}
	.row.drop-before::before,
	.row.drop-after::after {
		content: "";
		position: absolute;
		left: 8px;
		right: 8px;
		height: 2px;
		border-radius: 99px;
		background: var(--tc-accent);
		pointer-events: none;
	}
	.row.drop-before::before {
		top: -3px;
	}
	.row.drop-after::after {
		bottom: -3px;
	}
	.row:hover {
		background: var(--tc-hover);
		border-color: var(--tc-line);
	}
	.row.on {
		background: var(--tc-elevated);
		border-color: color-mix(in srgb, var(--tc-accent) 48%, var(--tc-line-strong));
		box-shadow: inset 0 1px 0 rgb(255 255 255 / 5%);
	}
	.pick {
		display: flex;
		align-items: center;
		gap: 11px;
		width: 100%;
		height: 54px;
		padding: 0 42px 0 12px;
		border-radius: inherit;
		text-align: left;
	}
	.dot {
		--tone: var(--tc-muted);
		width: 7px;
		height: 7px;
		flex: none;
		border-radius: 99px;
		background: var(--tone);
	}
	.dot.good {
		--tone: var(--tc-good);
	}
	.dot.warn {
		--tone: var(--tc-warning);
	}
	.dot.danger {
		--tone: var(--tc-danger);
	}
	.dot.hollow {
		background: transparent;
		box-shadow: inset 0 0 0 1.5px var(--tone);
	}
	.dot.pulse {
		animation: fp-dot-pulse 1s ease-in-out infinite;
	}
	@keyframes fp-dot-pulse {
		50% {
			opacity: 0.35;
		}
	}
	.text {
		flex: 1;
		min-width: 0;
	}
	.name,
	.meta {
		display: block;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	.name {
		font-weight: 600;
		font-size: 13.5px;
		line-height: 1.25;
		color: var(--tc-ink);
	}
	.meta {
		margin-top: 2px;
		font: 500 11px/1.3 var(--tc-font-mono);
		color: var(--tc-muted);
	}
	.meta.bad {
		color: var(--tc-danger);
	}
	.edit {
		position: absolute;
		top: 50%;
		right: 8px;
		transform: translateY(-50%);
		opacity: 0;
		transition: opacity 130ms var(--tc-ease);
	}
	.row:hover .edit,
	.row.on .edit,
	.edit:focus-within {
		opacity: 1;
	}
	.add {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
		width: 100%;
		height: 38px;
		margin-top: 2px;
		border: 1px dashed var(--tc-line-strong);
		border-radius: var(--tc-r-row);
		color: var(--tc-muted);
		font-size: 12.5px;
		font-weight: 500;
		transition:
			color 140ms var(--tc-ease),
			border-color 140ms var(--tc-ease),
			background-color 140ms var(--tc-ease);
	}
	.add:hover {
		color: var(--tc-ink);
		border-color: var(--tc-focus-border);
		background: var(--tc-control-bg);
	}
	.add-card {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 10px;
		min-height: 120px;
		border: 1px dashed var(--tc-line-strong);
		border-radius: 10px;
		color: var(--tc-muted);
		font-size: 13px;
		font-weight: 500;
		transition:
			color 140ms var(--tc-ease),
			border-color 140ms var(--tc-ease),
			background-color 140ms var(--tc-ease);
	}
	.add-card:hover {
		color: var(--tc-ink);
		border-color: var(--tc-focus-border);
		background: var(--tc-control-bg);
	}
	.add-ic {
		width: 34px;
		height: 34px;
		display: grid;
		place-items: center;
		border: 1px solid var(--tc-line-strong);
		border-radius: 8px;
		background: var(--tc-control-bg);
	}
	.empty {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 10px;
		padding: 18px;
		color: var(--tc-muted);
		font-size: 12.5px;
	}
	.ghost {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 28px;
		padding: 0 10px;
		border: 1px solid var(--tc-line-strong);
		border-radius: 7px;
		background: var(--tc-control-bg);
		color: var(--tc-ink);
		font-size: 12px;
	}
	.ghost:hover {
		background: var(--tc-control-hover);
	}
	@media (prefers-reduced-motion: reduce) {
		.dot.pulse {
			animation: none;
		}
	}
</style>
