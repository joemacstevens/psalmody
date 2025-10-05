import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type VoiceChoice = 'female' | 'male';

type SettingsState = {
  voice: VoiceChoice;
  ambient: boolean;
  showAffirmations: boolean;
  reminderTime: string; // HH:MM 24h, default 10:00
  voiceId: string | null; // explicit selected TTS voice identifier
  setVoice: (v: VoiceChoice) => void;
  setAmbient: (b: boolean) => void;
  setShowAffirmations: (b: boolean) => void;
  setReminderTime: (t: string) => void;
  setVoiceId: (id: string | null) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      voice: 'female',
      ambient: false,
      showAffirmations: true,
      reminderTime: '10:00',
      voiceId: null,
      setVoice: (voice) => set({ voice }),
      setAmbient: (ambient) => set({ ambient }),
      setShowAffirmations: (showAffirmations) => set({ showAffirmations }),
      setReminderTime: (reminderTime) => set({ reminderTime }),
      setVoiceId: (voiceId) => set({ voiceId }),
    }),
    {
      name: 'psalmody-settings',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
