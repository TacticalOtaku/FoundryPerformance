import type { Levers } from "./types";

export const CORE_KEYS = {
	perfMode: "core.performanceMode",
	maxFps: "core.maxFPS",
	pixelRatioScaling: "core.pixelRatioResolutionScaling",
	lightAnimation: "core.lightAnimation",
	visionAnimation: "core.visionAnimation",
	mipmap: "core.mipmap"
} as const;

const BACKUP_KEY = "fp.backup.core";
const FOUNDRY_MAX_FPS = 60;

export function coreValues(l: Levers): Record<string, unknown> {
	return {
		[CORE_KEYS.perfMode]: l.perfMode,
		// Foundry caps its setting at 60; higher limits are applied directly on the ticker
		[CORE_KEYS.maxFps]: Math.min(l.maxFps, FOUNDRY_MAX_FPS),
		[CORE_KEYS.pixelRatioScaling]: l.pixelRatioScaling,
		[CORE_KEYS.lightAnimation]: l.lightAnimation,
		[CORE_KEYS.visionAnimation]: l.visionAnimation,
		[CORE_KEYS.mipmap]: l.mipmap
	};
}

export interface PrebootStorage {
	getItem?(k: string): string | null;
	setItem(k: string, v: string): void;
	removeItem(k: string): void;
}

/**
 * Foundry stores client settings in localStorage as JSON under `namespace.key`.
 * Captures the user's original pre-client values once so safe mode can restore them.
 */
export function writePreboot(storage: PrebootStorage, values: Record<string, unknown>): void {
	if (typeof storage.getItem === "function" && storage.getItem(BACKUP_KEY) === null) {
		const original: Record<string, string | null> = {};
		for (const k of Object.keys(values)) original[k] = storage.getItem(k);
		storage.setItem(BACKUP_KEY, JSON.stringify(original));
	}
	for (const [k, v] of Object.entries(values)) storage.setItem(k, JSON.stringify(v));
}

/** Safe mode: restores the player's pre-client values when backed up, otherwise clears managed keys. */
export function clearPreboot(storage: PrebootStorage): void {
	let restored = false;
	if (typeof storage.getItem === "function") {
		const raw = storage.getItem(BACKUP_KEY);
		if (raw) {
			try {
				const original = JSON.parse(raw) as Record<string, string | null>;
				for (const k of Object.values(CORE_KEYS)) {
					const prev = original[k];
					if (typeof prev === "string") storage.setItem(k, prev);
					else storage.removeItem(k);
				}
				restored = true;
			} catch {
				/* corrupted backup falls back to removing keys */
			}
			storage.removeItem(BACKUP_KEY);
		}
	}
	if (!restored) {
		for (const k of Object.values(CORE_KEYS)) storage.removeItem(k);
	}
}

export interface SettingsHost {
	settings: {
		settings: Map<string, { default?: unknown; scope?: string }>;
		get(ns: string, key: string): unknown;
		set(ns: string, key: string, value: unknown): Promise<unknown>;
	};
}

export interface ReconcileResult {
	applied: string[];
	missing: string[];
	failed: string[];
}

export async function reconcile(game: SettingsHost, values: Record<string, unknown>): Promise<ReconcileResult> {
	const result: ReconcileResult = { applied: [], missing: [], failed: [] };
	for (const [full, value] of Object.entries(values)) {
		// Never modify world-scoped settings (as GM that would alter every player's game)
		const scope = game.settings.settings.get(full)?.scope;
		if (scope !== "client" && scope !== "user") {
			result.missing.push(full);
			continue;
		}
		const dot = full.indexOf(".");
		const ns = full.slice(0, dot);
		const key = full.slice(dot + 1);
		try {
			if (game.settings.get(ns, key) !== value) await game.settings.set(ns, key, value);
			result.applied.push(full);
		} catch {
			result.failed.push(full);
		}
	}
	return result;
}

export function defaultValues(game: SettingsHost, keys: string[]): Record<string, unknown> {
	const out: Record<string, unknown> = {};
	for (const k of keys) {
		const cfg = game.settings.settings.get(k);
		if (cfg) out[k] = cfg.default;
	}
	return out;
}

interface ModuleSetting {
	module: string;
	key: string;
	value: (l: Levers) => unknown;
}

const MODULE_SETTINGS: ModuleSetting[] = [
	{ module: "sequencer", key: "sequencer.effectsEnabled", value: (l) => l.sequencer },
	// FXMaster 8.x: client-scoped `enable`; `disableAll` is world-scoped
	{ module: "fxmaster", key: "fxmaster.enable", value: (l) => l.fxmaster }
];

export function moduleValues(isActive: (id: string) => boolean, l: Levers): Record<string, unknown> {
	const out: Record<string, unknown> = {};
	for (const m of MODULE_SETTINGS) if (isActive(m.module)) out[m.key] = m.value(l);
	return out;
}
