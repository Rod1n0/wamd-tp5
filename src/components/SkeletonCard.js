import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function SkeletonCard() {
  const { theme } = useTheme();
  const { colors } = theme;
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.75,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity,
        },
      ]}
    >
      <View style={[styles.media, { backgroundColor: colors.surfaceElevated }]} />
      <View style={styles.body}>
        <View style={[styles.lineLg, { backgroundColor: colors.surfaceElevated }]} />
        <View style={[styles.lineMd, { backgroundColor: colors.surfaceElevated }]} />
        <View style={styles.footer}>
          <View style={[styles.priceBar, { backgroundColor: colors.surfaceElevated }]} />
          <View style={[styles.btnBar, { backgroundColor: colors.surfaceElevated }]} />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
  },
  media: {
    height: 186,
  },
  body: {
    padding: 15,
    gap: 10,
  },
  lineLg: {
    height: 16,
    width: '68%',
    borderRadius: 6,
  },
  lineMd: {
    height: 12,
    width: '90%',
    borderRadius: 6,
  },
  footer: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceBar: {
    height: 20,
    width: 110,
    borderRadius: 6,
  },
  btnBar: {
    height: 34,
    width: 82,
    borderRadius: 10,
  },
});
