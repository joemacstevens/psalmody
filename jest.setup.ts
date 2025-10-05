// Extend jest DOM-like matchers for React Native testing
import '@testing-library/jest-native/extend-expect';

// Stable color scheme for theme-dependent components via project hook alias
jest.mock('@/hooks/use-color-scheme', () => ({
  useColorScheme: () => 'light',
}));
