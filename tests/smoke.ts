import { Binding, Measurement, Accessibility, VERSION } from '../generated/player';

const key: Binding = { device: 'remote', context: 'playback', key: 'left', action: 'seek_back' };
const sample: Measurement = { evidence: 'observed', width: null, height: null,
  bitrate_kbps: null, tier: 'unknown', hdr: null, codec: null };
const prefs: Accessibility = { captions: true, audio_description: false,
  text_percent: 150, high_contrast: true, reduce_motion: true };
// @ts-expect-error Unknown measurements must not become invented evidence.
const bad: Measurement = { ...sample, evidence: 'estimated' };
if (VERSION !== 1 || key.action !== 'seek_back' || !prefs.captions) throw Error('contract');
