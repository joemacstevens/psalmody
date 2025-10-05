import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Bookmark = { psalmId: number; verse?: number; createdAt: number };

type UserState = {
  favorites: number[];
  bookmarks: Bookmark[];
  toggleFavorite: (id: number) => void;
  addBookmark: (b: Bookmark) => void;
  removeBookmark: (psalmId: number, verse?: number) => void;
  isFavorite: (id: number) => boolean;
};

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      favorites: [],
      bookmarks: [],
      toggleFavorite: (id) =>
        set((s) => {
          const exists = s.favorites.includes(id);
          return { favorites: exists ? s.favorites.filter((x) => x !== id) : [...s.favorites, id] };
        }),
      addBookmark: (b) =>
        set((s) => {
          const exists = s.bookmarks.some((x) => x.psalmId === b.psalmId && x.verse === b.verse);
          return exists ? s : { bookmarks: [b, ...s.bookmarks] };
        }),
      removeBookmark: (psalmId, verse) =>
        set((s) => ({
          bookmarks: s.bookmarks.filter((x) => !(x.psalmId === psalmId && x.verse === verse)),
        })),
      isFavorite: (id) => get().favorites.includes(id),
    }),
    {
      name: 'psalmody-user',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ favorites: s.favorites, bookmarks: s.bookmarks }),
    }
  )
);

