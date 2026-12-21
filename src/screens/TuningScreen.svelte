<script lang="ts">
	import CacheControl from "../components/CacheControl.svelte";
	import Button from "../components/tactile/Button.svelte";
	import Core from "../components/tactile/Core.svelte";
	import Field from "../components/tactile/Field.svelte";
	import Icon from "../components/tactile/Icon.svelte";
	import IconButton from "../components/tactile/IconButton.svelte";
	import Pill from "../components/tactile/Pill.svelte";
	import Section from "../components/tactile/Section.svelte";
	import Segments from "../components/tactile/Segments.svelte";
	import Select from "../components/tactile/Select.svelte";
	import Slider from "../components/tactile/Slider.svelte";
	import Swatches from "../components/tactile/Swatches.svelte";
	import Toggle from "../components/tactile/Toggle.svelte";
	import { t } from "../lib/i18n.svelte";
	import { openWindow } from "../lib/motion";
	import { app, LEVER_LIMITS } from "../lib/store.svelte";
	import { tipFor } from "../lib/tooltip.svelte";
	import type { TipKey } from "../lib/tips";
	import type { AngleBackend, Levers, LocalePref, ProfileId, ThemePref, VideoMode } from "../lib/types";

	const dto = $derived(app.dto!);
	const tuning = $derived(app.tuning);
	const scope = $derived(tuning.scope);
	const l = $derived(tuning.resolved);
	const over = $derived(tuning.overrides);
	const n = $derived(tuning.overrideCount);
	const mod = (...keys: (keyof Levers)[]) => keys.some((k) => over[k] !== undefined && over[k] !== null);
	const server = $derived(tuning.server);
	const title = $derived(server ? server.name : t("tuning.global"));
	const scopeServer = $derived(tuning.scopeServer);
	const scopeOptions = $derived([
		{ value: "global", label: t("tuning.global") },
		scopeServer ? { value: scopeServer.id, label: scopeServer.name } : { value: "", label: t("tuning.scopeServer"), disabled: true }
	]);
	const toggles = $derived<{ key: keyof Levers; label: string; tipKey: TipKey }[]>([
		{ key: "adaptive", label: t("tuning.adaptive"), tipKey: "adaptive" },
		{ key: "lightAnimation", label: t("tuning.lightAnimation"), tipKey: "lightAnimation" },
		{ key: "visionAnimation", label: t("tuning.visionAnimation"), tipKey: "visionAnimation" },
		{ key: "mipmap", label: t("tuning.mipmap"), tipKey: "mipmap" },
		{ key: "pixelRatioScaling", label: t("tuning.pixelRatio"), tipKey: "pixelRatio" },
		{ key: "uiBlur", label: t("tuning.uiBlur"), tipKey: "uiBlur" },
		{ key: "sequencer", label: "Sequencer", tipKey: "sequencer" },
		{ key: "fxmaster", label: "FXMaster", tipKey: "fxmaster" }
	]);
	const pct = (v: number) => `${Math.round(v * 100)}%`;

	const profiles = $derived(
		(["quality", "balance", "potato"] as ProfileId[]).map((p) => ({ value: p as ProfileId | "inherit", label: t(`profile.${p}.long`) }))
	);
	const profileOptions = $derived(server ? [{ value: "inherit" as const, label: t("profile.inherit") }, ...profiles] : profiles);
	const profileValue = $derived(tuning.profileValue);

	const videoOptions = $derived((["play", "pauseUnfocused", "static"] as VideoMode[]).map((v) => ({ value: v, label: t(`video.${v}`) })));
	const perfOptions = [3, 2, 1, 0].map((v) => ({ value: v, label: ["LOW", "MED", "HIGH", "MAX"][v] }));
	const angleOptions = (["d3d11", "d3d11on12", "gl", "vulkan"] as AngleBackend[]).map((v) => ({ value: v, label: v.toUpperCase() }));
	const cacheOptions = $derived([1024, 2048, 4096].map((v) => ({ value: v, label: `${v / 1024} ${t("unit.gb")}` })));
	const localeOptions = $derived((["auto", "ru", "en"] as LocalePref[]).map((v) => ({ value: v, label: v === "auto" ? t("locale.auto") : v.toUpperCase() })));
	const themeOptions = $derived((["auto", "day", "night"] as ThemePref[]).map((v) => ({ value: v, label: t(`theme.${v}`) })));

	let extraDraft = $derived(dto.settings.engine.extraArgs);
	const badTokens = $derived(
		extraDraft
			.split(/\s+/)
			.map((s) => s.trim())
			.filter((s) => s.length > 0 && !s.startsWith("--"))
	);

	function saveExtraArgs(raw: string) {
		const trimmed = raw.trim();
		if (trimmed === dto.settings.engine.extraArgs) return;
		void app.saveSettings({ engine: { ...dto.settings.engine, extraArgs: trimmed } });
	}
</script>

<div class="tuning" use:openWindow>
	<header class="head" data-part>
		<IconButton label={t("tuning.back")} onclick={() => app.closeScreen()}>
			<Icon name="back" size={16} />
		</IconButton>
		<div class="titles">
			<h1>{t("tuning.title")}</h1>
			<span class="for">{title}</span>
		</div>
		{#if n > 0}<Pill>{t("tuning.changed", { n })}</Pill>{/if}
		<span class="sp"></span>
		<div class="scope">
			<Segments
				showLabel={false}
				label={t("tuning.scope")}
				tip={tipFor("scope", t("tuning.scope"))}
				options={scopeOptions}
				value={scope.kind === "global" ? "global" : scope.id}
				onchange={(v) => app.openTuning(v === "global" ? { kind: "global" } : { kind: "server", id: v })}
			/>
		</div>
	</header>

	<div class="body" data-part>
		<Core fill scroll pad="20px 22px 24px">
			<div class="sections">
				<Section title={t("tuning.sec.levers")}>
					<Segments
						label={t("tuning.profile")}
						tip={tipFor("profile", t("tuning.profile"))}
						options={profileOptions}
						value={profileValue}
						onchange={(v) => app.setScopeProfile(v === "inherit" ? null : (v as ProfileId))}
					/>
					<div class="grid">
						{#if l.adaptive}
							<Slider
								label={t("tuning.resMin")}
								tip={tipFor("resolution", t("tuning.resMin"))}
								value={l.resMin}
								min={LEVER_LIMITS.res.uiMin}
								max={LEVER_LIMITS.res.uiMax}
								step={LEVER_LIMITS.res.step}
								format={(v) => `${pct(v)}`}
								modified={mod("resMin")}
								onchange={(v) => app.setResolution(v)}
							/>
							<Slider
								label={t("tuning.resMax")}
								tip={tipFor("resolution", t("tuning.resMax"))}
								value={l.resMax}
								min={LEVER_LIMITS.res.uiMin}
								max={LEVER_LIMITS.res.uiMax}
								step={LEVER_LIMITS.res.step}
								format={(v) => `${pct(v)}`}
								modified={mod("resMax")}
								onchange={(v) => app.setResolutionMax(v)}
							/>
						{:else}
							<Slider
								label={t("tuning.resolution")}
								tip={tipFor("resolution", t("tuning.resolution"))}
								value={l.resMin}
								min={LEVER_LIMITS.res.uiMin}
								max={LEVER_LIMITS.res.uiMax}
								step={LEVER_LIMITS.res.step}
								format={(v) => pct(v)}
								modified={mod("resMin", "resMax")}
								onchange={(v) => app.setResolution(v)}
							/>
						{/if}
						<Slider
							label={t("tuning.maxFps")}
							tip={tipFor("maxFps", t("tuning.maxFps"))}
							value={l.maxFps}
							min={LEVER_LIMITS.maxFps.uiMin}
							max={LEVER_LIMITS.maxFps.uiMax}
							step={LEVER_LIMITS.maxFps.step}
							ticks={[...LEVER_LIMITS.maxFps.ticks]}
							presets={[...LEVER_LIMITS.maxFps.presets]}
							editable
							inputLabel={t("tuning.fpsInput")}
							format={(v) => String(v)}
							modified={mod("maxFps")}
							onchange={(v) => app.setLevers({ maxFps: v })}
						/>
						<Slider
							label={t("tuning.unfocused")}
							tip={tipFor("unfocused", t("tuning.unfocused"))}
							value={l.unfocusedFps}
							min={LEVER_LIMITS.unfocusedFps.uiMin}
							max={LEVER_LIMITS.unfocusedFps.uiMax}
							step={LEVER_LIMITS.unfocusedFps.step}
							format={(v) => String(v)}
							modified={mod("unfocusedFps")}
							onchange={(v) => app.setLevers({ unfocusedFps: v })}
						/>
						<Segments
							label={t("tuning.perfMode")}
							tip={tipFor("perfMode", t("tuning.perfMode"))}
							options={perfOptions}
							value={l.perfMode}
							modified={mod("perfMode")}
							onchange={(v) => app.setLevers({ perfMode: v as Levers["perfMode"] })}
						/>
					</div>
					<div class="grid toggles">
						{#each toggles as tg (tg.key)}
							<Toggle
								label={tg.label}
								tip={tipFor(tg.tipKey, tg.label)}
								checked={Boolean(l[tg.key])}
								modified={mod(tg.key)}
								onchange={(v) => app.setLevers({ [tg.key]: v } as Partial<Levers>)}
							/>
						{/each}
					</div>
					<div class="grid">
						<Segments
							label={t("tuning.video")}
							tip={tipFor("video", t("tuning.video"))}
							options={videoOptions}
							value={l.video}
							modified={mod("video")}
							onchange={(v) => app.setLevers({ video: v as VideoMode })}
						/>
					</div>
				</Section>

				{#if !server}
					<Section title={t("tuning.sec.engine")}>
						<div class="grid">
							<Select
								label={t("tuning.angle")}
								tip={tipFor("angle", t("tuning.angle"))}
								options={angleOptions}
								value={dto.settings.engine.angle}
								onchange={(v) => app.saveSettings({ engine: { ...dto.settings.engine, angle: v as AngleBackend } })}
							/>
							<Segments
								label={t("tuning.cache")}
								tip={tipFor("cache", t("tuning.cache"))}
								options={cacheOptions}
								value={dto.settings.engine.diskCacheMb}
								onchange={(v) => app.saveSettings({ engine: { ...dto.settings.engine, diskCacheMb: v } })}
							/>
						</div>
						<CacheControl />
						<Field
							label={t("tuning.extraArgs")}
							mono
							bind:value={extraDraft}
							placeholder="--flag=value"
							spellcheck={false}
							error={badTokens.length ? t("tuning.extraArgsBad", { tokens: badTokens.slice(0, 3).join(", ") }) : null}
							hint={t("tuning.extraArgsHint")}
							onchange={(e) => saveExtraArgs(e.currentTarget.value)}
							onkeydown={(e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									saveExtraArgs(e.currentTarget.value);
									e.currentTarget.blur();
								}
							}}
						>
							{#snippet end()}
								{#if extraDraft.trim()}
									<Button onclick={() => { extraDraft = ""; saveExtraArgs(""); }}>
										<Icon name="close" size={12} />
										{t("tuning.extraArgsClear")}
									</Button>
								{/if}
							{/snippet}
						</Field>
					</Section>

					<Section title={t("tuning.sec.look")}>
						<div class="grid">
							<Segments label={t("tuning.theme")} options={themeOptions} value={dto.settings.theme} onchange={(v) => app.saveSettings({ theme: v as ThemePref })} />
							<Segments label={t("tuning.language")} options={localeOptions} value={dto.settings.locale} onchange={(v) => app.saveSettings({ locale: v as LocalePref })} />
						</div>
						<Swatches label={t("tuning.accent")} value={dto.settings.accent} onchange={(v) => app.saveSettings({ accent: v })} />
					</Section>
				{/if}
			</div>
		</Core>
	</div>

	<footer class="foot" data-part>
		{#if app.undoSnapshot}
			<span class="undo-msg" role="status">{t("tuning.undone", { n: app.undoSnapshot.count })}</span>
			<Button onclick={() => void app.undoResetOverrides()}>
				<Icon name="rotateLeft" size={13} />
				{t("tuning.undo")}
			</Button>
			<span class="sp"></span>
		{:else}
			<span>{t("tuning.engineLine", { angle: dto.settings.engine.angle.toUpperCase(), cache: dto.settings.engine.diskCacheMb / 1024 })}</span>
			<span class="sp"></span>
			{#if n > 0}<span class="legend"><i aria-hidden="true"></i>{t("tuning.modifiedLegend")}</span>{/if}
		{/if}
		<Button disabled={n === 0} onclick={() => app.resetOverrides()}>
			<Icon name="rotateLeft" size={13} />
			{t("tuning.reset")}
		</Button>
	</footer>
</div>

<style>
	.tuning {
		height: 100%;
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
		gap: 12px;
		padding: 12px 14px 14px;
	}
	.head {
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
	}
	.titles {
		display: flex;
		align-items: baseline;
		gap: 10px;
		min-width: 0;
	}
	h1 {
		font: 700 18px/1.1 var(--tc-font-display);
		letter-spacing: -0.025em;
	}
	.for {
		min-width: 0;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		font: 500 12px/1 var(--tc-font-mono);
		color: var(--tc-muted);
	}
	.sp {
		flex: 1;
	}
	.scope {
		min-width: 340px;
		max-width: 440px;
		flex: 0 1 auto;
	}
	.body {
		min-height: 0;
	}
	.sections {
		display: grid;
		gap: 26px;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px 24px;
		align-items: start;
	}
	.toggles {
		gap: 2px 18px;
	}
	.foot {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 0 2px;
		font: 500 11px/1 var(--tc-font-mono);
		color: var(--tc-muted);
	}
	.legend {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}
	.legend i {
		width: 6px;
		height: 6px;
		border-radius: 99px;
		background: var(--tc-accent);
	}
	.undo-msg {
		color: var(--tc-ink);
	}
</style>
