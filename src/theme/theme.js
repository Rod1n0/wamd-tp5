export const darkTheme = {
  mode: 'dark',
  isDark: true,
  colors: {
    bg: '#09090B',
    surface: '#121216',
    surfaceElevated: '#1A1A22',
    surfaceHighlight: '#24242F',
    border: 'rgba(255, 255, 255, 0.08)',
    borderStrong: 'rgba(255, 255, 255, 0.16)',
    textPrimary: '#FAFAFA',
    textSecondary: '#A1A1AA',
    textMuted: '#71717A',
    accent: '#FFFFFF',
    accentText: '#09090B',
    brand: '#6366F1',
    brandSoft: 'rgba(99, 102, 241, 0.16)',
    success: '#22C55E',
    successBg: 'rgba(34, 197, 94, 0.14)',
    danger: '#EF4444',
    dangerBg: 'rgba(239, 68, 68, 0.14)',
    dangerBorder: 'rgba(239, 68, 68, 0.35)',
    warning: '#F59E0B',
    warningBg: 'rgba(245, 158, 11, 0.14)',
    overlay: 'rgba(9, 9, 11, 0.65)',
    tabBarBg: '#101015',
    cardGradient: ['rgba(9, 9, 11, 0)', 'rgba(9, 9, 11, 0.72)'],
    heroGradient: ['#161622', '#09090B'],
  },
};

export const lightTheme = {
  mode: 'light',
  isDark: false,
  colors: {
    bg: '#F7F7FA',
    surface: '#FFFFFF',
    surfaceElevated: '#F0F0F5',
    surfaceHighlight: '#E4E4EC',
    border: 'rgba(9, 9, 11, 0.08)',
    borderStrong: 'rgba(9, 9, 11, 0.16)',
    textPrimary: '#09090B',
    textSecondary: '#52525B',
    textMuted: '#71717A',
    accent: '#09090B',
    accentText: '#FFFFFF',
    brand: '#4F46E5',
    brandSoft: 'rgba(79, 70, 229, 0.10)',
    success: '#16A34A',
    successBg: 'rgba(22, 163, 74, 0.12)',
    danger: '#DC2626',
    dangerBg: 'rgba(220, 38, 38, 0.10)',
    dangerBorder: 'rgba(220, 38, 38, 0.28)',
    warning: '#D97706',
    warningBg: 'rgba(217, 119, 6, 0.12)',
    overlay: 'rgba(9, 9, 11, 0.5)',
    tabBarBg: '#FFFFFF',
    cardGradient: ['rgba(9, 9, 11, 0)', 'rgba(9, 9, 11, 0.55)'],
    heroGradient: ['#FFFFFF', '#F0F1F8'],
  },
};

export function formatDZD(value) {
  const num = Number(value) || 0;
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function normalizeProduct(product) {
  if (!product) return null;
  const id = String(product.id || product._id || '');
  const imageUrl = product.imageUrl || product.image || '';
  return {
    ...product,
    id,
    _id: id,
    imageUrl,
    image: imageUrl,
  };
}
