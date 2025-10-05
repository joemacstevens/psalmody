import React from 'react';
import { render } from '@testing-library/react-native';
import { ThemedText } from '@/components/themed-text';

describe('ThemedText', () => {
  it('renders provided children text', () => {
    const { getByText } = render(<ThemedText>Hello Psalmody</ThemedText>);
    expect(getByText('Hello Psalmody')).toBeTruthy();
  });
});

