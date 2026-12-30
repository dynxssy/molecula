class Gate extends AudioWorkletProcessor {
	constructor() {
		super();
		this.env = 0;
		this.gain = 0;
		this.hold = 0;
		this.open = .012;
		this.close = .006;
	}
	process(inputs, outputs) {
		const inp = inputs[0];
		const out = outputs[0];
		if (!inp || !inp.length) return true;
		const n = inp[0].length;
		let sum = 0;
		for (let c = 0; c < inp.length; c++) for (let i = 0; i < n; i++) sum += inp[c][i] * inp[c][i];
		const rms = Math.sqrt(sum / (n * inp.length));
		this.env += (rms - this.env) * (rms > this.env ? .6 : .08);
		if (this.env > this.open) this.hold = sampleRate * .35;
		else if (this.env > this.close) this.hold = Math.max(this.hold, sampleRate * .12);
		else this.hold -= n;
		const target = this.hold > 0 ? 1 : 0;
		const rate = target > this.gain ? 1 - Math.exp(-1 / (.002 * sampleRate)) : 1 - Math.exp(-1 / (.06 * sampleRate));
		for (let i = 0; i < n; i++) {
			this.gain += (target - this.gain) * rate;
			for (let c = 0; c < out.length; c++) out[c][i] = (inp[c] || inp[0])[i] * this.gain;
		}
		return true;
	}
}
registerProcessor("direkt-gate", Gate);
