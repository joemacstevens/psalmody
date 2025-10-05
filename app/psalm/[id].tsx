import { useMemo, useRef, useState } from 'react';
import { ImageBackground, StyleSheet, View, Text, TouchableOpacity, Dimensions, ScrollView, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { getPsalm } from '@/lib/psalms';
import { useToast } from '@/components/toast';
import { useProgressStore } from '@/stores/progress-store';

const { width, height } = Dimensions.get('window');

export default function PsalmDetailScreen() {
  const params = useLocalSearchParams();
  const id = useMemo(() => Number(params.id), [params.id]);
  const psalm = getPsalm(id);
  const [currentVerse, setCurrentVerse] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const addSession = useProgressStore((s) => s.addSession);
  const creditedRef = useRef(false);
  const showToast = useToast();

  if (!psalm) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Psalm {String(id)} not found.</Text>
      </View>
    );
  }

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleClose = () => {
    router.back();
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    const nearBottom = contentOffset.y + layoutMeasurement.height >= contentSize.height - 24;
    if (nearBottom && !creditedRef.current) {
      creditedRef.current = true;
      addSession(60);
      showToast('Completed for today ✔');
    }
  };

  return (
    <View style={styles.container}>
      {/* Background Image */}
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1080&q=80' }}
        style={styles.backgroundImage}
        imageStyle={styles.backgroundImageStyle}
      >
        {/* Close Button */}
        <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
          <IconSymbol name="xmark" size={20} color="white" />
        </TouchableOpacity>

        {/* Psalm Text (scrollable to bottom to complete) */}
        <View style={styles.textContainer}>
          <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: 60 }}>
            {psalm.verses.map((verse, index) => (
              <Text key={index} style={[styles.psalmText, index === currentVerse ? styles.highlightedVerse : styles.verseText]}>
                {verse}
              </Text>
            ))}
          </ScrollView>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${((currentVerse + 1) / psalm.verses.length) * 100}%` }]} />
          </View>
        </View>

        {/* Media Controls */}
        <View style={styles.mediaControls}>
          <TouchableOpacity style={styles.controlButton}>
            <IconSymbol name="gobackward" size={24} color="white" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.playPauseButton} onPress={handlePlayPause}>
            <IconSymbol name={isPlaying ? "pause.fill" : "play.fill"} size={32} color="white" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.controlButton}>
            <IconSymbol name="speaker.wave.2" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
  },
  backgroundImageStyle: {
    opacity: 0.9,
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 100,
  },
  psalmText: {
    fontSize: 18,
    lineHeight: 28,
    color: 'rgba(255, 255, 255, 0.95)',
    textAlign: 'center',
    fontFamily: 'serif',
  },
  verseText: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  highlightedVerse: {
    color: '#FFD700',
    textDecorationLine: 'underline',
    textDecorationColor: '#FFD700',
  },
  progressContainer: {
    paddingHorizontal: 40,
    paddingBottom: 20,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 2,
  },
  mediaControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingBottom: 40,
    gap: 40,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playPauseButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    color: 'white',
    textAlign: 'center',
    marginTop: 100,
  },
});
