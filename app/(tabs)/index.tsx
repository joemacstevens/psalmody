import { ImageBackground, StyleSheet, TouchableOpacity, View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { getPsalmOfTheDay, getFirstLine } from '@/lib/psalms';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function HomeScreen() {
  const psalm = getPsalmOfTheDay();
  const insets = useSafeAreaInsets();
  const currentDate = new Date();
  const dateString = currentDate.toLocaleDateString('en-US', { 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <View style={styles.container}>
      {/* Background Image */}
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1080&q=80' }}
        style={styles.backgroundImage}
        imageStyle={styles.backgroundImageStyle}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 8 }] }>
          <IconSymbol name="leaf.fill" size={24} color="#4A4A4A" />
          <Text style={styles.appTitle}>Psalmody</Text>
          <Text style={styles.dateText}>{dateString}</Text>
        </View>

        {/* Main Content */}
        <View style={styles.content}>
          {/* Psalm of the Day Card */}
          <View style={styles.psalmCard}>
            <Text style={styles.cardLabel}>PSALM OF THE DAY</Text>
            <Text style={styles.psalmNumber}>Psalm {psalm.id}</Text>
            <Text style={styles.psalmText}>{getFirstLine(psalm)}</Text>
          </View>

          {/* Today's Affirmation Card */}
          <View style={styles.affirmationCard}>
            <Text style={styles.cardLabel}>TODAY'S AFFIRMATION</Text>
            <Text style={styles.affirmationText}>I am calm, centered, and at peace.</Text>
            <View style={styles.editAffirmation}>
              <IconSymbol name="pencil" size={16} color="#8A8A8A" />
              <Text style={styles.editText}>Edit or generate your own</Text>
            </View>
          </View>

          {/* Play Button */}
          <Link href={`/player/${psalm.id}`} asChild>
            <TouchableOpacity style={styles.playButton}>
              <IconSymbol name="play.fill" size={32} color="white" />
            </TouchableOpacity>
          </Link>

          {/* Choose Different Psalm */}
          <Link href="/(tabs)/search" asChild>
            <TouchableOpacity style={styles.choosePsalmLink}>
              <Text style={styles.choosePsalmText}>Choose a different Psalm</Text>
            </TouchableOpacity>
          </Link>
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
    opacity: 0.8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#4A4A4A',
    fontFamily: 'System',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#4A4A4A',
    textAlign: 'center',
    lineHeight: 18,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 100, // Space for tab bar
  },
  psalmCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  affirmationCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8A8A8A',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  psalmNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2C2C2C',
    marginBottom: 12,
    fontFamily: 'System',
  },
  psalmText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4A4A4A',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  affirmationText: {
    fontSize: 16,
    lineHeight: 22,
    color: '#4A4A4A',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  editAffirmation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  editText: {
    fontSize: 14,
    color: '#8A8A8A',
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 24,
    shadowColor: '#2563EB',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  choosePsalmLink: {
    alignSelf: 'center',
  },
  choosePsalmText: {
    fontSize: 16,
    color: '#8A8A8A',
    textAlign: 'center',
  },
});
