import { useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, View, ImageBackground, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import { useSettingsStore } from '@/stores/settings-store';
import { Platform } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useToast } from '@/components/toast';
import { getPsalm } from '@/lib/psalms';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useProgressStore } from '@/stores/progress-store';

export default function PlayerScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const psalmId = Number(id);
  const insets = useSafeAreaInsets();
  const psalm = getPsalm(psalmId);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [completed, setCompleted] = useState(false);
  const addSession = useProgressStore((s) => s.addSession);
  const startedAtRef = useRef<number | null>(null);
  const creditedRef = useRef(false);
  const voicePref = useSettingsStore((s) => s.voice);
  const voiceId = useSettingsStore((s) => s.voiceId);
  const ambient = useSettingsStore((s) => s.ambient);
  const webAudioRef = useRef<any>(null);
  const showToast = useToast();

  const verses = useMemo(() => psalm?.verses ?? [], [psalm]);
  const scrollRef = useRef<ScrollView | null>(null);
  const offsetsRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    if (!psalm) return;

    const utter = verses[index];
    if (!utter) {
      setPlaying(false);
      setCompleted(true);
      return;
    }

    // Start credit timer when playback begins
    if (!startedAtRef.current) startedAtRef.current = Date.now();

    // Pick voice lazily based on preference if available
    const opts: Speech.SpeechOptions = {
      language: 'en-US',
      pitch: 1,
      rate: 1,
      volume,
      onDone: () => setIndex((i) => i + 1),
      onStopped: () => {},
    };
    if (voiceId) {
      opts.voice = voiceId;
      Speech.speak(utter, opts);
    } else {
      Speech.getAvailableVoicesAsync?.()
        .then((voices) => {
          const list = voices || [];
          const pref = voicePref === 'female' ? /samantha|ava|allison|victoria|female/i : /daniel|alex|george|male/i;
          const v = list.find((vv) => pref.test(vv.name) || pref.test(vv.identifier || ''));
          if (v) opts.voice = v.identifier;
          Speech.speak(utter, opts);
        })
        .catch(() => Speech.speak(utter, opts));
    }
  }, [playing, index]);

  // Auto-scroll to highlighted verse when index changes
  useEffect(() => {
    const y = offsetsRef.current[index];
    if (y != null && scrollRef.current) {
      scrollRef.current.scrollTo({ y: Math.max(0, y - 140), animated: true });
    }
  }, [index]);

  // Credit 60s once per session
  useEffect(() => {
    const timer = setInterval(() => {
      if (creditedRef.current) return;
      if (!startedAtRef.current) return;
      const elapsed = (Date.now() - startedAtRef.current) / 1000;
      if (elapsed >= 60) {
        addSession(60);
        creditedRef.current = true;
        showToast('Completed for today ✔');
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [addSession]);

  if (!psalm) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Psalm not found.</ThemedText>
      </ThemedView>
    );
  }

  const progress = verses.length > 0 ? Math.min(1, index / verses.length) : 0;
  const current = verses[index] || '';

  const onToggle = () => {
    if (playing) {
      Speech.stop();
      setPlaying(false);
      if (Platform.OS === 'web' && webAudioRef.current) {
        webAudioRef.current.stop?.();
        webAudioRef.current = null;
      }
    } else {
      setPlaying(true);
      // Start simple ambient on web without assets
      if (ambient && Platform.OS === 'web') {
        try {
          const ctx = new (window as any).AudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(174, ctx.currentTime); // Solfeggio-like tone
          gain.gain.setValueAtTime(0.02, ctx.currentTime);
          osc.connect(gain).connect(ctx.destination);
          osc.start();
          webAudioRef.current = { stop: () => { osc.stop(); ctx.close(); } };
        } catch {}
      }
    }
  };

  const onRestart = () => {
    Speech.stop();
    setIndex(0);
    setPlaying(true);
    startedAtRef.current = Date.now();
    creditedRef.current = false;
    if (ambient && Platform.OS === 'web') {
      try {
        const ctx = new (window as any).AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(174, ctx.currentTime);
        gain.gain.setValueAtTime(0.02, ctx.currentTime);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        webAudioRef.current = { stop: () => { osc.stop(); ctx.close(); } };
      } catch {}
    }
  };

  return (
    <ThemedView style={styles.container}>
      <Pressable onPress={() => router.back()} style={[styles.close, { top: 8 + insets.top }]} accessibilityLabel="Close">
        <IconSymbol name="xmark" size={28} color="#fff" />
      </Pressable>
      <ImageBackground
        source={require('@/assets/images/landscape-background.jpg')}
        style={styles.bg}
        imageStyle={{ resizeMode: 'cover' }}
      >
        <View style={styles.center}>
          <ScrollView ref={scrollRef} contentContainerStyle={styles.scrollContent}>
            {verses.map((v, i) => (
              <Text
                key={i}
                onLayout={(e) => {
                  offsetsRef.current[i] = e.nativeEvent.layout.y;
                }}
                style={[styles.verseLarge, i === index && styles.verseHighlight]}
              >
                {v}
              </Text>
            ))}
          </ScrollView>
        </View>
        <View style={styles.progressBarWrap}>
          <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
        </View>
        <View style={styles.controls}>
          <Pressable onPress={onRestart} style={styles.ctrlBtn} accessibilityLabel="Restart">
            <IconSymbol name="arrow.counterclockwise" size={28} color="#fff" />
          </Pressable>
          <Pressable onPress={onToggle} style={styles.playBtn} accessibilityLabel={playing ? 'Pause' : 'Play'}>
            <IconSymbol name={playing ? 'pause.fill' : 'play.fill'} size={36} />
          </Pressable>
          <Pressable
            onPress={() => setVolume((v) => (v > 0 ? 0 : 1))}
            style={styles.ctrlBtn}
            accessibilityLabel="Toggle volume"
          >
            <IconSymbol name={volume > 0 ? 'speaker.wave.3.fill' : 'speaker.slash.fill'} size={28} color="#fff" />
          </Pressable>
        </View>
      </ImageBackground>
    </ThemedView>
  );
}

const { height } = Dimensions.get('window');
const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 32 },
  close: { position: 'absolute', right: 16, zIndex: 10, padding: 8 },
  bg: { flex: 1, justifyContent: 'space-between' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  verseLarge: {
    fontSize: 30,
    lineHeight: 42,
    textAlign: 'center',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowRadius: 8,
    textShadowOffset: { width: 0, height: 2 },
  },
  verseHighlight: {
    color: '#fde047',
    textDecorationLine: 'underline',
    textDecorationColor: '#fde047',
    textDecorationStyle: 'solid',
  },
  scrollContent: { paddingHorizontal: 24, paddingVertical: 48, gap: 18 },
  progressBarWrap: {
    height: 6,
    marginHorizontal: 24,
    marginBottom: 16,
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: '#eab308' },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  ctrlBtn: { padding: 16 },
  playBtn: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
});
