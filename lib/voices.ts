import * as Speech from 'expo-speech';

export type VoiceInfo = Speech.Voice & { recommended?: boolean };

const RECOMMENDED_IOS = [
  'Samantha',
  'Ava',
  'Allison',
  'Nicky',
  'Victoria',
  'Alex',
  'Daniel',
  'Karen',
];

export async function getEnglishVoices(): Promise<VoiceInfo[]> {
  const voices = (await Speech.getAvailableVoicesAsync?.()) || [];
  const english = voices.filter((v) => (v.language || '').toLowerCase().startsWith('en'));
  // Heuristics: prefer enhanced/premium quality and recommended names
  const mapped: VoiceInfo[] = english.map((v) => ({
    ...v,
    recommended: RECOMMENDED_IOS.some((n) => v.name?.includes(n)),
  }));
  mapped.sort((a, b) => {
    const aRec = a.recommended ? 1 : 0;
    const bRec = b.recommended ? 1 : 0;
    if (aRec !== bRec) return bRec - aRec;
    const aq = (a as any).quality || '';
    const bq = (b as any).quality || '';
    if (aq !== bq) return String(bq).localeCompare(String(aq));
    return String(a.name).localeCompare(String(b.name));
  });
  return mapped;
}

