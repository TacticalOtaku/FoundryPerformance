export class FrameStats {
	private buf: Float64Array;
	private scratch: Float64Array;
	private next = 0;
	private count = 0;

	constructor(capacity: number) {
		this.buf = new Float64Array(capacity);
		this.scratch = new Float64Array(capacity);
	}

	push(ms: number): void {
		this.buf[this.next] = ms;
		this.next = (this.next + 1) % this.buf.length;
		if (this.count < this.buf.length) this.count++;
	}

	get size(): number {
		return this.count;
	}

	recent(count: number): number[] {
		const n = Math.min(count, this.count);
		const out = new Array<number>(n);
		for (let i = 0; i < n; i++) {
			const idx = (this.next - n + i + this.buf.length) % this.buf.length;
			out[i] = this.buf[idx];
		}
		return out;
	}

	/** Zero-allocation average directly over the ring buffer. */
	avgMs(count: number): number {
		const n = Math.min(count, this.count);
		if (n === 0) return 0;
		const len = this.buf.length;
		let idx = (this.next - n + len) % len;
		let sum = 0;
		for (let i = 0; i < n; i++) {
			sum += this.buf[idx];
			idx++;
			if (idx === len) idx = 0;
		}
		return sum / n;
	}

	/** Zero-array-allocation 1% low FPS using a reusable typed scratch buffer. */
	low1(count: number): number {
		const n = Math.min(count, this.count);
		if (n === 0) return 0;
		const len = this.buf.length;
		let idx = (this.next - n + len) % len;
		for (let i = 0; i < n; i++) {
			this.scratch[i] = this.buf[idx];
			idx++;
			if (idx === len) idx = 0;
		}
		const view = this.scratch.subarray(0, n);
		view.sort();
		const k = Math.max(1, Math.floor(n * 0.01));
		let sum = 0;
		for (let i = n - k; i < n; i++) sum += view[i];
		return 1000 / (sum / k);
	}
}

/** FPS of the slowest 1% frames. */
export function low1(samplesMs: number[]): number {
	if (samplesMs.length === 0) return 0;
	const sorted = [...samplesMs].sort((a, b) => b - a);
	const k = Math.max(1, Math.floor(sorted.length * 0.01));
	let sum = 0;
	for (let i = 0; i < k; i++) sum += sorted[i];
	return 1000 / (sum / k);
}

export function summarize(samplesMs: number[]): { avg: number; low1: number; min: number } {
	if (samplesMs.length === 0) return { avg: 0, low1: 0, min: 0 };
	let sum = 0;
	let worst = 0;
	for (const x of samplesMs) {
		sum += x;
		if (x > worst) worst = x;
	}
	return { avg: 1000 / (sum / samplesMs.length), low1: low1(samplesMs), min: 1000 / worst };
}
