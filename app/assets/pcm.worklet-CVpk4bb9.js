class Pcm extends AudioWorkletProcessor {
	constructor() {
		super();
		this.q = [];
		this.off = 0;
		this.queued = 0;
		this.playing = false;
		this.port.onmessage = (e) => {
			const a = new Float32Array(e.data);
			this.q.push(a);
			this.queued += a.length / 2;
			const max = sampleRate * .25;
			while (this.queued > max && this.q.length > 1) {
				const old = this.q.shift();
				this.queued -= (old.length - this.off) / 2;
				this.off = 0;
			}
		};
	}
	process(_in, outputs) {
		const [l, r] = outputs[0];
		const n = l.length;
		if (!this.playing && this.queued < sampleRate * .04) return true;
		this.playing = true;
		for (let i = 0; i < n; i++) {
			const cur = this.q[0];
			if (!cur) {
				this.playing = false;
				break;
			}
			l[i] = cur[this.off];
			if (r) r[i] = cur[this.off + 1];
			this.off += 2;
			this.queued--;
			if (this.off >= cur.length) {
				this.q.shift();
				this.off = 0;
			}
		}
		return true;
	}
}
registerProcessor("direkt-pcm", Pcm);
