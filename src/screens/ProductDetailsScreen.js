import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatDZD, normalizeProduct } from '../theme/theme';
import ErrorBanner from '../components/ErrorBanner';

export default function ProductDetailsScreen({ route, navigation }) {
  const initialProduct = normalizeProduct(route.params?.product);
  const { theme } = useTheme();
  const { colors } = theme;
  const { addToCart, getItemQuantity } = useCart();
  const { isAuthenticated, token, handleAuthExpired } = useAuth();

  const [product, setProduct] = useState(initialProduct);
  const [imgError, setImgError] = useState(false);
  const [loadingFresh, setLoadingFresh] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const fetchFreshProduct = useCallback(async () => {
    if (!initialProduct?.id) return;
    setLoadingFresh(true);
    try {
      const fresh = await api.getProductById(initialProduct.id);
      if (fresh) {
        setProduct(normalizeProduct(fresh));
      }
    } catch {
      // Keep the passed product snapshot if refresh fails
    } finally {
      setLoadingFresh(false);
    }
  }, [initialProduct?.id]);

  useEffect(() => {
    fetchFreshProduct();
  }, [fetchFreshProduct]);

  if (!product) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
        <View style={styles.missingWrap}>
          <Text style={[styles.missingText, { color: colors.textPrimary }]}>
            Product not found.
          </Text>
          <Pressable
            onPress={() => navigation.goBack()}
            style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
          >
            <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
              Go Back
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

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

  const specChips = product.specs
    ? product.specs
        .split(/[·•|,]/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const handleDelete = () => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to permanently delete "${product.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setError('');
            setDeleting(true);
            try {
              await api.deleteProduct(product.id, token);
              navigation.goBack();
            } catch (err) {
              if (err.status === 401) {
                await handleAuthExpired();
                navigation.goBack();
              } else {
                setError(err.message || 'Failed to delete product.');
              }
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bg }]}
      edges={['bottom']}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Image */}
        <View style={[styles.heroWrap, { backgroundColor: colors.surfaceElevated }]}>
          {!imgError && product.imageUrl ? (
            <Image
              source={{ uri: product.imageUrl }}
              style={styles.heroImage}
              resizeMode="cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <View style={styles.heroFallback}>
              <Ionicons
                name="hardware-chip-outline"
                size={48}
                color={colors.textMuted}
              />
            </View>
          )}

          <LinearGradient
            colors={['rgba(9,9,11,0.55)', 'rgba(9,9,11,0)', 'rgba(9,9,11,0.75)']}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />

          <SafeAreaView edges={['top']} style={styles.heroTopOverlay}>
            <Pressable
              onPress={() => navigation.goBack()}
              style={({ pressed }) => [
                styles.floatingBtn,
                { opacity: pressed ? 0.75 : 1 },
              ]}
              accessibilityLabel="Back"
            >
              <Ionicons name="chevron-back" size={22} color="#FAFAFA" />
            </Pressable>

            <View style={styles.heroBadges}>
              <View style={styles.heroCategoryPill}>
                <Text style={styles.heroCategoryText}>{product.category}</Text>
              </View>
              {hasDiscount && (
                <View style={[styles.heroDiscountPill, { backgroundColor: colors.brand }]}>
                  <Text style={styles.heroDiscountText}>-{discountPercent}%</Text>
                </View>
              )}
            </View>
          </SafeAreaView>
        </View>

        {/* Details Content */}
        <View style={styles.detailsBody}>
          {error ? <ErrorBanner message={error} /> : null}

          <View style={styles.metaRow}>
            <View
              style={[
                styles.stockPill,
                {
                  backgroundColor: inStock ? colors.successBg : colors.dangerBg,
                },
              ]}
            >
              <View
                style={[
                  styles.stockDot,
                  { backgroundColor: inStock ? colors.success : colors.danger },
                ]}
              />
              <Text
                style={[
                  styles.stockText,
                  { color: inStock ? colors.success : colors.danger },
                ]}
              >
                {inStock
                  ? product.stock !== undefined
                    ? `${product.stock} units available`
                    : 'In Stock'
                  : 'Out of Stock'}
              </Text>
            </View>

            {loadingFresh && (
              <ActivityIndicator size="small" color={colors.brand} />
            )}
          </View>

          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {product.name}
          </Text>

          <View style={styles.priceBlock}>
            <Text style={[styles.price, { color: colors.textPrimary }]}>
              {formatDZD(product.price)}{' '}
              <Text style={[styles.currency, { color: colors.textSecondary }]}>
                DZD
              </Text>
            </Text>
            {hasDiscount && (
              <Text style={[styles.originalPrice, { color: colors.textMuted }]}>
                {formatDZD(product.originalPrice)} DZD
              </Text>
            )}
          </View>

          {/* Specifications */}
          {specChips.length > 0 && (
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                SPECIFICATIONS
              </Text>
              <View style={styles.specChipsWrap}>
                {specChips.map((spec, idx) => (
                  <View
                    key={`${spec}-${idx}`}
                    style={[
                      styles.specChip,
                      {
                        backgroundColor: colors.surfaceElevated,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="sparkles-outline"
                      size={12}
                      color={colors.brand}
                    />
                    <Text
                      style={[
                        styles.specChipText,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {spec}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Overview */}
          <View
            style={[
              styles.sectionCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
              OVERVIEW
            </Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {product.description}
            </Text>
          </View>

          {/* Trust / Store Guarantees */}
          <View
            style={[
              styles.trustRow,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.trustItem}>
              <Ionicons name="shield-checkmark-outline" size={16} color={colors.brand} />
              <Text style={[styles.trustText, { color: colors.textSecondary }]}>
                12-Month Warranty
              </Text>
            </View>
            <View style={[styles.trustDivider, { backgroundColor: colors.border }]} />
            <View style={styles.trustItem}>
              <Ionicons name="cube-outline" size={16} color={colors.brand} />
              <Text style={[styles.trustText, { color: colors.textSecondary }]}>
                Free Delivery
              </Text>
            </View>
          </View>

          {/* Seller / Store Management Actions */}
          {isAuthenticated && (
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
                MANAGE LISTING
              </Text>
              <View style={styles.adminRow}>
                <Pressable
                  onPress={() =>
                    navigation.navigate('ProductForm', { product })
                  }
                  style={({ pressed }) => [
                    styles.adminBtn,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.borderStrong,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Ionicons
                    name="create-outline"
                    size={16}
                    color={colors.textPrimary}
                  />
                  <Text
                    style={[styles.adminBtnText, { color: colors.textPrimary }]}
                  >
                    Edit Product
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleDelete}
                  disabled={deleting}
                  style={({ pressed }) => [
                    styles.adminBtn,
                    {
                      backgroundColor: colors.dangerBg,
                      borderColor: colors.dangerBorder,
                      opacity: pressed || deleting ? 0.7 : 1,
                    },
                  ]}
                >
                  {deleting ? (
                    <ActivityIndicator size="small" color={colors.danger} />
                  ) : (
                    <>
                      <Ionicons
                        name="trash-outline"
                        size={16}
                        color={colors.danger}
                      />
                      <Text
                        style={[styles.adminBtnText, { color: colors.danger }]}
                      >
                        Delete
                      </Text>
                    </>
                  )}
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Purchase Bar */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
        ]}
      >
        <View>
          <Text style={[styles.bottomLabel, { color: colors.textMuted }]}>
            Total Price
          </Text>
          <Text style={[styles.bottomPrice, { color: colors.textPrimary }]}>
            {formatDZD(product.price)} DZD
          </Text>
        </View>

        <Pressable
          onPress={() => addToCart(product)}
          style={({ pressed }) => [
            styles.ctaBtn,
            {
              backgroundColor: qtyInCart > 0 ? colors.brand : colors.accent,
              opacity: pressed ? 0.88 : 1,
            },
          ]}
        >
          <Ionicons
            name={qtyInCart > 0 ? 'checkmark-circle' : 'bag-add'}
            size={18}
            color={qtyInCart > 0 ? '#FFFFFF' : colors.accentText}
          />
          <Text
            style={[
              styles.ctaBtnText,
              { color: qtyInCart > 0 ? '#FFFFFF' : colors.accentText },
            ]}
          >
            {qtyInCart > 0 ? `Add Another (${qtyInCart} in Cart)` : 'Add to Cart'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  heroWrap: {
    height: 310,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTopOverlay: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
  },
  floatingBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(9, 9, 11, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  heroCategoryPill: {
    backgroundColor: 'rgba(9, 9, 11, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  heroCategoryText: {
    color: '#FAFAFA',
    fontSize: 12,
    fontWeight: '600',
  },
  heroDiscountPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  heroDiscountText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  detailsBody: {
    padding: 18,
    gap: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  stockDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  stockText: {
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  priceBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  price: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  currency: {
    fontSize: 14,
    fontWeight: '600',
  },
  originalPrice: {
    fontSize: 14,
    textDecorationLine: 'line-through',
  },
  sectionCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 15,
    gap: 10,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  specChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  specChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  specChipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  description: {
    fontSize: 14.5,
    lineHeight: 22,
  },
  trustRow: {
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  trustText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  trustDivider: {
    width: 1,
    height: 18,
  },
  adminRow: {
    flexDirection: 'row',
    gap: 10,
  },
  adminBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  adminBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  bottomBar: {
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  bottomLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  bottomPrice: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  ctaBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  ctaBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  missingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  missingText: {
    fontSize: 16,
    fontWeight: '600',
  },
  primaryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
