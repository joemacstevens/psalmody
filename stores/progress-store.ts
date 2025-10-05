import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Session = { id: string; date: string; seconds: number };

type ProgressState = {
  sessions: Session[];
  addSession: (seconds: number, when?: Date) => void;
  getTodaySeconds: (when?: Date) => number;
};

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      sessions: [],
      addSession: (seconds, when = new Date()) =>
        set((s) => ({
          sessions: [
            { id: `${when.getTime()}` + Math.random().toString(36).slice(2), date: when.toISOString(), seconds },
            ...s.sessions,
          ],
        })),
      getTodaySeconds: (when = new Date()) => {
        const d0 = new Date(when.getFullYear(), when.getMonth(), when.getDate()).getTime();
        const d1 = d0 + 24 * 60 * 60 * 1000;
        return get()
          .sessions.filter((s) => {
            const t = new Date(s.date).getTime();
            return t >= d0 && t < d1;
          })
          .reduce((acc, x) => acc + x.seconds, 0);
      },
    }),
    {
      name: 'psalmody-progress',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ sessions: s.sessions }),
    }
  )
);

