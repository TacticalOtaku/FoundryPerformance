import type { VideoMode } from "../types";

export interface VideoLike {
	paused: boolean;
	pause(): void;
	play(): Promise<void>;
}

/** Scene video textures: background, tiles, tokens (PIXI v7 and v8). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function collectVideos(canvas: any): HTMLVideoElement[] {
	const meshes = canvas?.primary?.videoMeshes;
	if (!meshes) return [];
	const out = new Set<HTMLVideoElement>();
	const add = (v: unknown) => {
		if (typeof HTMLVideoElement !== "undefined" && v instanceof HTMLVideoElement) out.add(v);
	};
	for (const m of meshes) {
		add(m?.sourceElement);
		add(m?.texture?.baseTexture?.resource?.source);
		add(m?.texture?.source?.resource);
	}
	return out.size ? [...out] : [];
}

/** Reports where the first video mesh stores its HTMLVideoElement source (for v14 diagnostics). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function probeVideoMesh(canvas: any): unknown {
	const first = canvas?.primary?.videoMeshes?.values?.().next?.().value;
	if (!first) return null;
	const kind = (v: unknown) => (v === undefined || v === null ? null : ((v as object).constructor?.name ?? typeof v));
	return {
		mesh: kind(first),
		sourceElement: kind(first.sourceElement),
		baseTextureResourceSource: kind(first.texture?.baseTexture?.resource?.source),
		textureSourceResource: kind(first.texture?.source?.resource)
	};
}

export class VideoController {
	private mode: VideoMode = "play";
	private focused = true;
	private pausedByUs = new Set<VideoLike>();

	constructor(private find: () => VideoLike[]) {}

	setMode(m: VideoMode): void {
		this.mode = m;
		this.sync();
	}

	setFocused(f: boolean): void {
		this.focused = f;
		this.sync();
	}

	sync(): void {
		const shouldPause = this.mode === "static" || (this.mode === "pauseUnfocused" && !this.focused);
		const found = this.find();
		if (found.length === 0) {
			this.pausedByUs.clear();
			return;
		}
		if (this.pausedByUs.size > 0) {
			const present = new Set(found);
			for (const v of this.pausedByUs) if (!present.has(v)) this.pausedByUs.delete(v);
		}
		for (const v of found) {
			if (shouldPause) {
				if (!v.paused) {
					v.pause();
					this.pausedByUs.add(v);
				}
			} else if (this.pausedByUs.has(v)) {
				this.pausedByUs.delete(v);
				v.play().catch(() => {});
			}
		}
	}
}
