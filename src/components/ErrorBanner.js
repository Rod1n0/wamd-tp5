import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function ErrorBanner({ message, onRetry, retryLabel = 'Retry' }) {
  const { theme } = useTheme();
  const { colors } = theme;

  if (!message) return null;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.dangerBg,
          borderColor: colors.dangerBorder,
        },
      ]}
    >
      <View style={styles.left}>
        <Ionicons name="alert-circle" size={18} color={colors.danger} />
        <Text style={[styles.text, { color: colors.danger }]}>{message}</Text>
      </View>
      {onRetry && (
        <Pressable
          onPress={onRetry}
          style={({ pressed }) => [
            styles.retryBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.dangerBorder,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text style={[styles.retryText, { color: colors.danger }]}>
            {retryLabel}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  text: {
    fontSize: 12.5,
    fontWeight: '500',
    lineHeight: 17,
    flex: 1,
  },
  retryBtn: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  retryText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
