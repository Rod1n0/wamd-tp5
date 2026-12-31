import React, { useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { formatDZD } from '../theme/theme';

export default function ProductCard({ product, onPress }) {
  const { theme } = useTheme();
  const { colors } = theme;
  const { addToCart, getItemQuantity } = useCart();
  const [imgError, setImgError] = useState(false);

  const qtyInCart = getItemQuantity(product.id);
  const hasDiscount =
    product.originalPrice && Number(product.originalPrice) > Number(product.price);
  const discountPercent = hasDiscount
    ? Math.round(
        ((Number(product.originalPrice) - Number(product.price)) /
          Number(product.originalPrice)) *
          100
      )
    : 0;
  const inStock = product.stock === undefined || Number(product.stock) > 0;

  return (
    <Pressable
      onPress={() => onPress(product)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.94 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}
    >
      <View
        style={[
          styles.mediaWrap,
          { backgroundColor: colors.surfaceElevated, borderBottomColor: colors.border },
        ]}
      >
        {!imgError && product.imageUrl ? (
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <View style={styles.imageFallback}>
            <Ionicons name="hardware-chip-outline" size={34} color={colors.textMuted} />
            <Text style={[styles.fallbackText, { color: colors.textMuted }]}>
              {product.category}
            </Text>
          </View>
        )}

        <LinearGradient
          colors={colors.cardGradient}
          style={styles.mediaGradient}
          pointerEvents="none"
        />

        <View style={styles.badgesRow}>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryPillText}>{product.category}</Text>
          </View>
          {hasDiscount && (
            <View style={[styles.discountPill, { backgroundColor: colors.brand }]}>
              <Text style={styles.discountPillText}>-{discountPercent}%</Text>
            </View>
          )}
        </View>

        <View style={styles.stockOverlay}>
          <View
            style={[
              styles.stockDot,
              { backgroundColor: inStock ? colors.success : colors.danger },
            ]}
          />
          <Text style={styles.stockOverlayText}>
            {inStock
              ? product.stock !== undefined
                ? `${product.stock} in stock`
                : 'In stock'
              : 'Out of stock'}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text
          style={[styles.title, { color: colors.textPrimary }]}
          numberOfLines={1}
        >
          {product.name}
        </Text>
        <Text
          style={[styles.specs, { color: colors.textSecondary }]}
          numberOfLines={2}
        >
          {product.specs || product.description}
        </Text>

        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <View>
            <View style={styles.priceRow}>
              <Text style={[styles.price, { color: colors.textPrimary }]}>
                {formatDZD(product.price)}
              </Text>
              <Text style={[styles.currency, { color: colors.textSecondary }]}>
                DZD
              </Text>
            </View>
            {hasDiscount && (
              <Text style={[styles.originalPrice, { color: colors.textMuted }]}>
                {formatDZD(product.originalPrice)} DZD
              </Text>
            )}
          </View>

          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              addToCart(product);
            }}
            style={({ pressed }) => [
              styles.addBtn,
              {
                backgroundColor: qtyInCart > 0 ? colors.brand : colors.accent,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Ionicons
              name={qtyInCart > 0 ? 'checkmark' : 'bag-add-outline'}
              size={15}
              color={qtyInCart > 0 ? '#FFFFFF' : colors.accentText}
            />
            <Text
              style={[
                styles.addBtnText,
                { color: qtyInCart > 0 ? '#FFFFFF' : colors.accentText },
              ]}
            >
              {qtyInCart > 0 ? `In Cart (${qtyInCart})` : 'Add'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
  },
  mediaWrap: {
    height: 186,
    position: 'relative',
    borderBottomWidth: 1,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  fallbackText: {
    fontSize: 12,
    fontWeight: '500',
  },
  mediaGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 82,
  },
  badgesRow: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryPill: {
    backgroundColor: 'rgba(9, 9, 11, 0.72)',
    borderColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  categoryPillText: {
    color: '#FAFAFA',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  discountPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  discountPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  stockOverlay: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stockDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  stockOverlayText: {
    color: '#F4F4F5',
    fontSize: 11,
    fontWeight: '600',
  },
  body: {
    padding: 15,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  specs: {
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 14,
  },
  footer: {
    borderTopWidth: 1,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  price: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  currency: {
    fontSize: 11,
    fontWeight: '600',
  },
  originalPrice: {
    fontSize: 11.5,
    textDecorationLine: 'line-through',
    marginTop: 1,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 11,
  },
  addBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
