import { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Switch, View, Text, TouchableOpacity } from 'react-native';
import * as Speech from 'expo-speech';

import { ThemedText } from '@/components/themed-text';
import { ThemedSafeArea } from '@/components/themed-safe-area';
import { useSettingsStore } from '@/stores/settings-store';
import { getEnglishVoices, type VoiceInfo } from '@/lib/voices';

export default function SettingsScreen() {
  const voice = useSettingsStore((s) => s.voice);
  const ambient = useSettingsStore((s) => s.ambient);
  const showAffirmations = useSettingsStore((s) => s.showAffirmations);
  const reminderTime = useSettingsStore((s) => s.reminderTime);
  const setVoice = useSettingsStore((s) => s.setVoice);
  const setAmbient = useSettingsStore((s) => s.setAmbient);
  const setShowAffirmations = useSettingsStore((s) => s.setShowAffirmations);
  const voiceId = useSettingsStore((s) => s.voiceId);
  const setVoiceId = useSettingsStore((s) => s.setVoiceId);

  const [voices, setVoices] = useState<VoiceInfo[]>([]);
  useEffect(() => {
    getEnglishVoices().then(setVoices).catch(() => setVoices([]));
  }, []);

  const preview = (id?: string | null) => {
    const text = 'The Lord is my shepherd; I shall not want.';
    const opts: Speech.SpeechOptions = id ? { voice: id } : {};
    Speech.stop();
    Speech.speak(text, { rate: 1, pitch: 1, ...opts });
  };

  const reminderText = useMemo(() => reminderTime || '10:00', [reminderTime]);

  return (
    <ThemedSafeArea style={styles.container}>
      <ThemedText type="subtitle" style={styles.section}>Audio Settings</ThemedText>
      <View style={styles.row}>
        <Pressable onPress={() => setVoice('female')} style={[styles.pill, voice === 'female' && styles.pillActive]}>
          <ThemedText>Soothing Female</ThemedText>
        </Pressable>
        <Pressable onPress={() => setVoice('male')} style={[styles.pill, voice === 'male' && styles.pillActive]}>
          <ThemedText>Deep Male</ThemedText>
        </Pressable>
      </View>
      <View style={styles.row}
      >
        <ThemedText style={{ flex: 1 }}>Ambient Music</ThemedText>
        <Switch value={ambient} onValueChange={setAmbient} />
      </View>

      {/* Voice selection */}
      {voices.length > 0 && (
        <View style={{ gap: 8 }}>
          <ThemedText style={{ opacity: 0.7 }}>Voices (iOS/Browser)</ThemedText>
          <View style={styles.voiceGrid}>
            {voices.slice(0, 6).map((v) => (
              <TouchableOpacity
                key={v.identifier}
                style={[styles.voiceChip, voiceId === v.identifier && styles.voiceChipActive]}
                onPress={() => setVoiceId(voiceId === v.identifier ? null : v.identifier)}
              >
                <Text style={styles.voiceChipText}>{v.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.row}>
            <ThemedText style={{ flex: 1 }}>
              Selected: {voices.find((v) => v.identifier === voiceId)?.name || 'Auto'}
            </ThemedText>
            <Pressable onPress={() => preview(voiceId)} style={styles.pill}>
              <ThemedText>Preview</ThemedText>
            </Pressable>
          </View>
        </View>
      )}

      <ThemedText type="subtitle" style={styles.section}>Notification Settings</ThemedText>
      <View style={styles.row}>
        <ThemedText style={{ flex: 1 }}>Daily Reminder</ThemedText>
        <ThemedText>{reminderText}</ThemedText>
      </View>

      <ThemedText type="subtitle" style={styles.section}>Content Settings</ThemedText>
      <View style={styles.row}>
        <ThemedText style={{ flex: 1 }}>Show Affirmations</ThemedText>
        <Switch value={showAffirmations} onValueChange={setShowAffirmations} />
      </View>
    </ThemedSafeArea>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  section: { marginTop: 8, marginBottom: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  voiceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  voiceChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderRadius: 12,
  },
  voiceChipActive: {
    backgroundColor: Platform.select({ ios: '#cfe0ff', android: '#cfe0ff', default: '#cfe0ff' }),
  },
  voiceChipText: { fontSize: 14 },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(0,0,0,0.06)',
    borderRadius: 999,
    marginRight: 8,
  },
  pillActive: { backgroundColor: Platform.select({ ios: '#cfe0ff', android: '#cfe0ff', default: '#cfe0ff' }) },
});
