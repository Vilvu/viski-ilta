import {
  Alert,
  createTheme,
  Input,
  InputWrapper,
  Modal,
  Title,
} from '@mantine/core';

const serif = "'Georgia', 'Times New Roman', serif";

/**
 * The app's whisky-brown / gold / cream palette as a Mantine theme.
 * Mantine fills buttons with shade 6 and hovers with shade 7, so the brand
 * colours sit at those indices.
 */
export const theme = createTheme({
  primaryColor: 'whisky',
  primaryShade: 6,
  black: '#2C1810',
  colors: {
    whisky: [
      '#FDF8F0', // page background
      '#F6EADB',
      '#E8D5C4',
      '#D9B99A',
      '#C4966B',
      '#A8683A',
      '#8B4513', // primary
      '#6B3410', // primary dark (hover, footer)
      '#52280C',
      '#2C1810',
    ],
    gold: [
      '#FCF6E8',
      '#F7EAC9',
      '#F0DBA3',
      '#E7CA7C',
      '#DDB964',
      '#D4A853', // secondary
      '#B98D3C',
      '#97722E',
      '#755823',
      '#544018',
    ],
    // Warm neutrals: Mantine draws borders, placeholders and dimmed text
    // from "gray", so shifting it keeps them in the brown family.
    gray: [
      '#FDF8F0',
      '#F8EFE3',
      '#F1E3D3',
      '#E8D5C4', // borders
      '#DCC4AE',
      '#B8A190',
      '#6B5B52', // muted text
      '#55463E',
      '#3D2F28',
      '#2C1810',
    ],
    red: [
      '#FEF2F2',
      '#FEE2E2',
      '#FECACA',
      '#FCA5A5',
      '#F87171',
      '#EF4444',
      '#DC2626', // error
      '#B91C1C',
      '#991B1B',
      '#7F1D1D',
    ],
  },
  fontFamily: 'system-ui, -apple-system, sans-serif',
  headings: {
    fontFamily: serif,
    sizes: { h1: { fontSize: '2rem' }, h2: { fontSize: '1.5rem' } },
  },
  defaultRadius: 'md',
  shadows: {
    sm: '0 2px 8px rgba(44, 24, 16, 0.1)',
    md: '0 4px 16px rgba(44, 24, 16, 0.15)',
  },
  components: {
    Title: Title.extend({ defaultProps: { c: 'whisky.6' } }),
    Input: Input.extend({
      styles: { input: { backgroundColor: 'var(--mantine-color-whisky-0)' } },
    }),
    InputWrapper: InputWrapper.extend({
      styles: {
        label: {
          fontWeight: 600,
          color: 'var(--mantine-color-dimmed)',
          marginBottom: 4,
        },
      },
    }),
    // Error text takes the alert's colour instead of Mantine's default black.
    Alert: Alert.extend({
      styles: { message: { color: 'var(--alert-color)' } },
    }),
    Modal: Modal.extend({
      defaultProps: { centered: true },
      styles: {
        title: {
          fontFamily: serif,
          fontSize: '1.5rem',
          fontWeight: 700,
          color: 'var(--mantine-color-whisky-7)',
        },
      },
    }),
  },
});
