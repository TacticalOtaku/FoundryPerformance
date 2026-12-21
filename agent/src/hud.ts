import type { Strings } from "./i18n";
import type { ProfileId } from "./types";

export interface HudData {
	fps: number;
	low1: number;
	ms: number;
	res: number;
	resDir?: -1 | 0 | 1;
	refreshHz?: number;
	/** null — baseline run (no profile applied). */
	profile: ProfileId | null;
	spark: number[];
}

const POS_KEY = "fp.hud.pos";
const PROFILES: ProfileId[] = ["quality", "balance", "potato"];

/* BestiaryJournal Obsidian Archival styling inside a closed shadow root */
const CSS = `
:host{all:initial}
.hud{position:fixed;z-index:2147483000;width:202px;background:rgba(11,13,18,.92);color:#f0ede6;
 border:1px solid rgba(242,236,224,.15);border-radius:10px;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 14px 32px rgba(0,0,0,.55);
 backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
 font:500 10.5px/1.3 "JetBrains Mono","Cascadia Mono",ui-monospace,Consolas,monospace;
 padding:10px 12px;user-select:none;cursor:grab;font-variant-numeric:tabular-nums;
 contain:layout style paint}
.hud:active{cursor:grabbing}
.hud[hidden]{display:none}
.top{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.big-wrap{display:flex;align-items:baseline;gap:5px}
.big{font:700 24px/1 "Unbounded","Onest",system-ui,sans-serif;letter-spacing:-.03em;color:#f0ede6}
.unit{font-size:9.5px;letter-spacing:.08em;color:#9e9a91}
.badge{padding:2px 6px;border-radius:999px;border:1px solid rgba(242,236,224,.15);
 background:rgba(255,255,255,.04);font-size:9px;font-weight:600;letter-spacing:.06em;color:#f0ede6}
canvas{display:block;width:100%;height:22px;margin:8px 0 7px;border-radius:3px;background:rgba(255,255,255,.025)}
.row{display:flex;justify-content:space-between;gap:8px}
.row b{color:#f0ede6;font-weight:600}
.dim{color:#9e9a91}
.meta{margin-top:2px;font-size:10px}
.status{margin-top:5px;color:#d4a259;font-size:9.5px;line-height:1.3;min-height:0;white-space:normal}
.status:empty{display:none}
.menu{margin-top:8px;border-top:1px solid rgba(242,236,224,.1);padding-top:8px;display:grid;gap:4px;cursor:default;
 font-family:"Onest",system-ui,-apple-system,"Segoe UI",sans-serif}
.menu[hidden]{display:none}
.mtitle{font:600 9px/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.11em;color:#9e9a91;margin-bottom:2px}
button{all:unset;box-sizing:border-box;cursor:pointer;height:26px;padding:0 8px;border-radius:6px;
 border:1px solid rgba(242,236,224,.13);background:rgba(255,255,255,.035);color:#f0ede6;
 font-size:11.5px;font-weight:500;text-align:center;line-height:24px}
button:hover{background:rgba(255,255,255,.08)}
button[aria-pressed=true]{background:rgba(224,155,108,.18);border-color:rgba(224,155,108,.55);color:#f0ede6;font-weight:600}
button:focus-visible{outline:2px solid rgba(242,236,224,.45);outline-offset:1px}
.bench{margin-top:2px;border-color:rgba(212,162,89,.45);background:rgba(212,162,89,.1);color:#f0d39f;font-weight:600}
.bench:hover{background:rgba(212,162,89,.18)}
.hint{margin-top:4px;font:500 8.5px/1.35 "JetBrains Mono",ui-monospace,monospace;color:#8a867e;text-align:center}
@media (prefers-reduced-motion:no-preference){button{transition:background-color .12s,border-color .12s}}
`;

const COLOR_GOOD = "#63c393";
const COLOR_WARN = "#d4a259";
const COLOR_BAD = "#ea7670";
const COLOR_REF = "rgba(242,236,224,0.14)";

export class Hud {
	private host = document.createElement("fp-hud");
	private box: HTMLDivElement;
	private el: Record<"fps" | "low" | "res" | "ms" | "hz" | "prof" | "status", HTMLElement>;
	private last: Record<string, string> = {};
	private menu: HTMLDivElement;
	private spark: HTMLCanvasElement;
	private ctx: CanvasRenderingContext2D | null;
	private buttons = new Map<ProfileId, HTMLButtonElement>();
	private resizeHandler: () => void;

	constructor(
		private t: Strings,
		h: { onProfile(id: ProfileId): void; onBench(): void }
	) {
		const root = this.host.attachShadow({ mode: "closed" });
		root.innerHTML = `<style>${CSS}</style>
<div class="hud" hidden>
 <div class="top">
  <span class="big-wrap"><span class="big" data-k="fps">--</span><span class="unit">FPS</span></span>
  <span class="badge" data-k="prof"></span>
 </div>
 <canvas width="176" height="22"></canvas>
 <div class="row dim"><span>1% LOW <b data-k="low">--</b></span><span>RES <b data-k="res">--</b></span></div>
 <div class="row dim meta"><span>FRAME <b data-k="ms">--</b> MS</span><span data-k="hz"></span></div>
 <div class="status" data-k="status"></div>
 <div class="menu" hidden><div class="mtitle">${t.menuTitle}</div></div>
</div>`;
		this.box = root.querySelector(".hud")!;
		this.menu = root.querySelector(".menu")!;
		this.spark = root.querySelector("canvas")!;
		this.ctx = this.spark.getContext("2d");
		const q = (k: string) => root.querySelector<HTMLElement>(`[data-k=${k}]`)!;
		this.el = { fps: q("fps"), low: q("low"), res: q("res"), ms: q("ms"), hz: q("hz"), prof: q("prof"), status: q("status") };

		for (const id of PROFILES) {
			const b = document.createElement("button");
			b.type = "button";
			b.textContent = t.profileLong[id];
			b.onclick = () => h.onProfile(id);
			this.buttons.set(id, b);
			this.menu.appendChild(b);
		}
		const bench = document.createElement("button");
		bench.type = "button";
		bench.className = "bench";
		bench.textContent = t.bench;
		bench.onclick = () => h.onBench();
		this.menu.appendChild(bench);
		const hint = document.createElement("div");
		hint.className = "hint";
		hint.textContent = t.hint;
		this.menu.appendChild(hint);

		this.restorePosition();
		this.enableDrag();
		this.resizeHandler = () => {
			if (!this.box.hidden) this.place(parseFloat(this.box.style.right), parseFloat(this.box.style.top));
		};
		window.addEventListener("resize", this.resizeHandler, { passive: true });
		(document.body ?? document.documentElement).appendChild(this.host);
	}

	isVisible(): boolean {
		return !this.box.hidden;
	}

	toggle(): void {
		if (this.box.hidden) this.show();
		else this.box.hidden = true;
	}

	toggleMenu(): void {
		this.show();
		this.menu.hidden = !this.menu.hidden;
		this.place(parseFloat(this.box.style.right), parseFloat(this.box.style.top));
	}

	status(text: string): void {
		this.setText("status", text);
		this.show();
	}

	private setText(key: keyof typeof this.el, value: string): void {
		if (this.last[key] === value) return;
		this.last[key] = value;
		this.el[key].textContent = value;
	}

	private show(): void {
		this.box.hidden = false;
		this.place(parseFloat(this.box.style.right), parseFloat(this.box.style.top));
	}

	private place(right: unknown, top: unknown): void {
		const fit = (v: unknown, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(Math.max(0, v), Math.max(0, max)) : 12);
		this.box.style.right = `${fit(right, innerWidth - this.box.offsetWidth)}px`;
		this.box.style.top = `${fit(top, innerHeight - this.box.offsetHeight)}px`;
	}

	update(d: HudData): void {
		if (this.box.hidden) return;
		this.setText("fps", String(Math.round(d.fps)));
		this.setText("low", String(Math.round(d.low1)));
		const arrow = d.resDir === -1 ? " ↓" : d.resDir === 1 ? " ↑" : "";
		this.setText("res", `${Math.round(d.res * 100)}%${arrow}`);
		this.setText("ms", d.ms.toFixed(1));
		this.setText("hz", d.refreshHz && Number.isFinite(d.refreshHz) ? `${d.refreshHz} HZ` : "");
		this.setText("prof", d.profile ? this.t.profile[d.profile] : this.t.base);
		for (const [id, b] of this.buttons) {
			const pressed = String(id === d.profile);
			if (b.getAttribute("aria-pressed") !== pressed) b.setAttribute("aria-pressed", pressed);
		}
		this.drawSpark(d.spark);
	}

	private drawSpark(fpsValues: number[]): void {
		const ctx = this.ctx;
		if (!ctx) return;
		const { width, height } = this.spark;
		ctx.clearRect(0, 0, width, height);
		const n = fpsValues.length;
		if (n === 0) return;
		let top = 60;
		for (let i = 0; i < n; i++) if (fpsValues[i] > top) top = fpsValues[i];

		// Subtle 60 FPS reference line
		const refY = Math.round(height - (60 / top) * height) + 0.5;
		ctx.fillStyle = COLOR_REF;
		ctx.fillRect(0, refY, width, 1);

		const w = width / n;
		const bw = Math.max(1, w - 1.2);
		for (let i = 0; i < n; i++) {
			const v = fpsValues[i];
			const bh = Math.max(1, (v / top) * height);
			ctx.fillStyle = v < 30 ? COLOR_BAD : v < 55 ? COLOR_WARN : COLOR_GOOD;
			ctx.fillRect(i * w, height - bh, bw, bh);
		}
	}

	private restorePosition(): void {
		let pos: { right?: unknown; top?: unknown } | null = null;
		try {
			const raw = localStorage.getItem(POS_KEY);
			if (raw) pos = JSON.parse(raw);
		} catch {
			/* storage unavailable or corrupted */
		}
		this.place(pos?.right, pos?.top);
	}

	private enableDrag(): void {
		this.box.addEventListener("pointerdown", (e) => {
			if ((e.target as HTMLElement).closest("button")) return;
			const startX = e.clientX;
			const startY = e.clientY;
			const startRight = parseFloat(this.box.style.right) || 12;
			const startTop = parseFloat(this.box.style.top) || 12;
			this.box.setPointerCapture(e.pointerId);
			const move = (ev: PointerEvent) => {
				this.place(startRight - (ev.clientX - startX), startTop + (ev.clientY - startY));
			};
			const stop = () => {
				this.box.removeEventListener("pointermove", move);
				this.box.removeEventListener("pointerup", stop);
				this.box.removeEventListener("pointercancel", stop);
				try {
					localStorage.setItem(POS_KEY, JSON.stringify({ right: parseFloat(this.box.style.right), top: parseFloat(this.box.style.top) }));
				} catch {
					/* non-fatal */
				}
			};
			this.box.addEventListener("pointermove", move);
			this.box.addEventListener("pointerup", stop);
			this.box.addEventListener("pointercancel", stop);
		});
	}
}
