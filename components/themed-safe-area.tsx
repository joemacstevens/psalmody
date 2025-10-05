import { SafeAreaView, type SafeAreaViewProps } from 'react-native-safe-area-context';
import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedSafeAreaProps = SafeAreaViewProps & {
  lightColor?: string;
  darkColor?: string;
};

export function ThemedSafeArea({ style, lightColor, darkColor, edges = ['top', 'left', 'right'], ...other }: ThemedSafeAreaProps) {
  const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');
  return (
    <SafeAreaView style={[{ backgroundColor, flex: 1 }, style]} edges={edges} {...other} />
  );
}

