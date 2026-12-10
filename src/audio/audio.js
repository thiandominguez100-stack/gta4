export class AudioEngine {
  constructor() {
    this.context = null;
    this.oscillator = null;
    this.subOscillator = null;
    this.gain = null;
    this.filter = null;
    this.enabled = true;
  }
  async unlock() {
    if (!this.enabled) return;
    if (!this.context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      this.context = new AudioContextClass();
      this.oscillator = this.context.createOscillator();
      this.oscillator.type = 'sawtooth';
      this.filter = this.context.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 170;
      this.gain = this.context.createGain();
      this.gain.gain.value = 0;
      this.subOscillator = this.context.createOscillator();
      this.subOscillator.type = 'triangle';
      const subGain = this.context.createGain();
      subGain.gain.value = 0.18;
      this.oscillator.connect(this.filter);
      this.filter.connect(this.gain);
      this.gain.connect(this.context.destination);
      this.subOscillator.connect(subGain);
      subGain.connect(this.context.destination);
      this.oscillator.start();
      this.subOscillator.start();
    }
    if (this.context.state === 'suspended') await this.context.resume();
  }
  updateVehicle(speed) {
    if (!this.context || !this.enabled || !this.gain) return;
    const now = this.context.currentTime;
    const normalized = Math.min(1, speed / 34);
    this.oscillator.frequency.setTargetAtTime(42 + normalized * 135, now, 0.08);
    this.subOscillator.frequency.setTargetAtTime(28 + normalized * 48, now, 0.1);
    this.filter.frequency.setTargetAtTime(130 + normalized * 720, now, 0.12);
    this.gain.gain.setTargetAtTime(0.012 + normalized * 0.032, now, 0.14);
  }
  setEnabled(enabled) {
    this.enabled = enabled;
    if (this.gain && this.context) {
      this.gain.gain.setTargetAtTime(enabled ? 0.012 : 0, this.context.currentTime, 0.08);
    }
  }
  stopVehicle() {
    if (this.gain && this.context) this.gain.gain.setTargetAtTime(0, this.context.currentTime, 0.12);
  }
}
