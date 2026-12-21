import type { Action } from "svelte/action";

/** Calm × Sharp archival easing curve from BestiaryJournal. */
export const TACTILE = "cubic-bezier(0.22, 1, 0.36, 1)";
export const DUR = { micro: 140, short: 200, base: 240, long: 340 } as const;
const SAFETY_MS = 1200;

type Pt = [number, number];
/** Kept for deterministic overshoot curve compatibility (tests verify start/end/peak). */
const SETTLE_PATH: [Pt, Pt, Pt, Pt][] = [
	[[0, 0], [0.18, 0.9], [0.3, 1.04], [0.52, 1.02]],
	[[0.52, 1.02], [0.7, 1], [0.84, 1], [1, 1]]
];
const bez = (a: number, b: number, c: number, d: number, t: number) => {
	const u = 1 - t;
	return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

/** Points for CSS `linear()` settle curve (Web Animations do not accept SVG paths). */
export function settlePoints(perSegment = 12): Pt[] {
	const out: Pt[] = [];
	for (const [p0, p1, p2, p3] of SETTLE_PATH) {
		for (let i = out.length ? 1 : 0; i <= perSegment; i++) {
			const t = i / perSegment;
			out.push([bez(p0[0], p1[0], p2[0], p3[0], t), bez(p0[1], p1[1], p2[1], p3[1], t)]);
		}
	}
	return out;
}

export const SETTLE = `linear(${settlePoints()
	.map(([x, y]) => `${+y.toFixed(4)} ${+(x * 100).toFixed(2)}%`)
	.join(", ")})`;

export const reduceMotion = (): boolean => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

const fadeIn = (el: HTMLElement) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DUR.micro, easing: "linear" });

/**
 * Calm × Sharp view reveal: transform + opacity only, crisp 8px lift, short stagger on `[data-part]`.
 * Safety timer guarantees elements never stay hidden in backgrounded WebViews.
 */
export const openWindow: Action<HTMLElement> = (root) => {
	const anims: Animation[] = [];
	if (reduceMotion()) anims.push(fadeIn(root));
	else {
		anims.push(
			root.animate([{ opacity: 0, transform: "translateY(8px) scale(0.985)" }, { opacity: 1, transform: "none" }], {
				duration: DUR.base,
				easing: TACTILE
			})
		);
		root.querySelectorAll<HTMLElement>("[data-part]").forEach((el, i) => {
			const delay = Math.min(i * 35, 180);
			anims.push(
				el.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], {
					duration: DUR.base,
					delay,
					easing: TACTILE,
					fill: "backwards"
				})
			);
		});
	}
	const safety = setTimeout(() => anims.forEach((a) => a.finish()), SAFETY_MS);
	return {
		destroy() {
			clearTimeout(safety);
			anims.forEach((a) => a.cancel());
		}
	};
};

/** Subtle tactile press feedback: crisp 0.98 scale, zero overshoot bounce. */
export const press: Action<HTMLElement> = (el) => {
	let anim: Animation | undefined;
	let held = false;
	const pressed = "scale(0.975)";
	const down = () => {
		if (reduceMotion() || ("disabled" in el && el.disabled)) return;
		anim?.cancel();
		anim = el.animate([{ transform: "none" }, { transform: pressed }], { duration: 80, easing: "ease-out", fill: "forwards" });
		held = true;
	};
	const up = () => {
		if (!held) return;
		held = false;
		anim?.cancel();
		const release = el.animate([{ transform: pressed }, { transform: "none" }], { duration: DUR.micro, easing: TACTILE });
		anim = release;
		release.onfinish = () => {
			if (anim === release) anim = undefined;
		};
	};
	el.addEventListener("pointerdown", down);
	for (const e of ["pointerup", "pointerleave", "pointercancel"]) el.addEventListener(e, up);
	return {
		destroy() {
			anim?.cancel();
			el.removeEventListener("pointerdown", down);
			for (const e of ["pointerup", "pointerleave", "pointercancel"]) el.removeEventListener(e, up);
		}
	};
};

/** Key-change reveal: subtle 6px vertical entrance using transform + opacity only. */
export const rise: Action<HTMLElement, unknown> = (el, key) => {
	let last = key;
	let anim: Animation | undefined;
	return {
		update(next) {
			if (next === last) return;
			last = next;
			anim?.cancel();
			anim = reduceMotion()
				? fadeIn(el)
				: el.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], {
						duration: DUR.short,
						easing: TACTILE
					});
		},
		destroy() {
			anim?.cancel();
		}
	};
};

/** Smooth numeric count-up over 340ms with hidden-window fallback timer. */
export const countTo: Action<HTMLElement, number> = (el, value) => {
	let shown = value;
	let raf = 0;
	let safety: ReturnType<typeof setTimeout> | undefined;
	const set = (v: number) => (el.textContent = String(Math.round(v)));
	set(value);
	const stop = () => {
		cancelAnimationFrame(raf);
		clearTimeout(safety);
	};
	return {
		update(next) {
			stop();
			const from = shown;
			shown = next;
			if (from === next || reduceMotion()) {
				set(next);
				return;
			}
			const t0 = performance.now();
			const step = (now: number) => {
				const k = Math.min(1, (now - t0) / DUR.long);
				set(from + (next - from) * (1 - (1 - k) ** 3));
				if (k < 1) raf = requestAnimationFrame(step);
			};
			raf = requestAnimationFrame(step);
			safety = setTimeout(() => {
				cancelAnimationFrame(raf);
				set(next);
			}, DUR.long + 100);
		},
		destroy: stop
	};
};
