import { DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#2E86AB',
    accent: '#A23B72',
    background: '#F8F9FA',
    surface: '#FFFFFF',
    error: '#F18F01',
    success: '#4CAF50',
    warning: '#FF9800',
    text: '#2C3E50',
  },
  roundness: 8,
};