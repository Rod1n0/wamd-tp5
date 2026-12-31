import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  Pressable,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import { formatDZD } from '../theme/theme';

export default function CartScreen({ navigation }) {
  const { theme } = useTheme();
  const { colors } = theme;
  const {
    items,
    totalItems,
    totalAmount,
    incrementQuantity,
    decrementQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderRef, setOrderRef] = useState('');

  const handleCheckout = () => {
    const code = Math.floor(1000 + Math.random() * 9000);
    setOrderRef(`#DZT-${code}`);
    setOrderPlaced(true);
    clearCart();
  };

  const handleClearConfirm = () => {
    Alert.alert('Clear Cart', 'Remove all items from your shopping bag?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear All', style: 'destructive', onPress: clearCart },
    ]);
  };

  if (orderPlaced) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.bg }]}
        edges={['top']}
      >
        <View style={styles.centerState}>
          <View
            style={[
              styles.stateCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.successCircle,
                { backgroundColor: colors.successBg },
              ]}
            >
              <Ionicons
                name="checkmark-done"
                size={34}
                color={colors.success}
              />
            </View>
            <Text style={[styles.stateTitle, { color: colors.textPrimary }]}>
              Order Confirmed
            </Text>
            {orderRef ? (
              <Text style={[styles.orderRefText, { color: colors.brand }]}>
                Order {orderRef}
              </Text>
            ) : null}
            <Text style={[styles.stateSub, { color: colors.textSecondary }]}>
              Thank you for shopping with DzTech. Your order has been received
              and will be prepared for delivery shortly.
            </Text>
            <Pressable
              onPress={() => {
                setOrderPlaced(false);
                navigation.navigate('Catalog');
              }}
              style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
            >
              <Text
                style={[styles.primaryBtnText, { color: colors.accentText }]}
              >
                Continue Shopping
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bg }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            Shopping Cart
          </Text>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
            {totalItems} {totalItems === 1 ? 'item' : 'items'} in your bag
          </Text>
        </View>

        {items.length > 0 && (
          <Pressable
            onPress={handleClearConfirm}
            style={({ pressed }) => [
              styles.clearBtn,
              {
                backgroundColor: colors.dangerBg,
                borderColor: colors.dangerBorder,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Ionicons name="trash-outline" size={14} color={colors.danger} />
            <Text style={[styles.clearBtnText, { color: colors.danger }]}>
              Clear
            </Text>
          </Pressable>
        )}
      </View>

      {items.length === 0 ? (
        <View style={styles.centerState}>
          <View
            style={[
              styles.stateCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: colors.surfaceElevated },
              ]}
            >
              <Ionicons
                name="bag-outline"
                size={32}
                color={colors.textMuted}
              />
            </View>
            <Text style={[styles.stateTitle, { color: colors.textPrimary }]}>
              Your cart is empty
            </Text>
            <Text style={[styles.stateSub, { color: colors.textSecondary }]}>
              Browse laptops, monitors, keyboards, and components to add items
              to your cart.
            </Text>
            <Pressable
              onPress={() => navigation.navigate('Catalog')}
              style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
            >
              <Text
                style={[styles.primaryBtnText, { color: colors.accentText }]}
              >
                Explore Catalog
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View
                style={[
                  styles.itemCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Pressable
                  onPress={() =>
                    navigation.navigate('ProductDetails', { product: item })
                  }
                  style={[
                    styles.thumbWrap,
                    { backgroundColor: colors.surfaceElevated },
                  ]}
                >
                  {item.imageUrl ? (
                    <Image
                      source={{ uri: item.imageUrl }}
                      style={styles.thumb}
                      resizeMode="cover"
                    />
                  ) : (
                    <Ionicons
                      name="hardware-chip-outline"
                      size={22}
                      color={colors.textMuted}
                    />
                  )}
                </Pressable>

                <View style={styles.itemInfo}>
                  <View style={styles.itemTopRow}>
                    <Text
                      style={[styles.itemName, { color: colors.textPrimary }]}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                    <Pressable
                      onPress={() => removeFromCart(item.id)}
                      hitSlop={8}
                    >
                      <Ionicons
                        name="close"
                        size={18}
                        color={colors.textMuted}
                      />
                    </Pressable>
                  </View>

                  <Text
                    style={[styles.itemUnit, { color: colors.textSecondary }]}
                  >
                    {formatDZD(item.price)} DZD each
                  </Text>

                  <View style={styles.itemBottomRow}>
                    <View
                      style={[
                        styles.stepper,
                        {
                          backgroundColor: colors.surfaceElevated,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Pressable
                        onPress={() => decrementQuantity(item.id)}
                        style={styles.stepBtn}
                      >
                        <Ionicons
                          name="remove"
                          size={15}
                          color={colors.textPrimary}
                        />
                      </Pressable>
                      <Text
                        style={[
                          styles.qtyText,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {item.quantity}
                      </Text>
                      <Pressable
                        onPress={() => incrementQuantity(item.id)}
                        style={styles.stepBtn}
                      >
                        <Ionicons
                          name="add"
                          size={15}
                          color={colors.textPrimary}
                        />
                      </Pressable>
                    </View>

                    <Text
                      style={[styles.lineTotal, { color: colors.textPrimary }]}
                    >
                      {formatDZD(Number(item.price) * item.quantity)} DZD
                    </Text>
                  </View>
                </View>
              </View>
            )}
          />

          {/* Summary Footer */}
          <View
            style={[
              styles.summaryCard,
              {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
              },
            ]}
          >
            <View style={styles.summaryRow}>
              <Text
                style={[styles.summaryLabel, { color: colors.textSecondary }]}
              >
                Subtotal ({totalItems} items)
              </Text>
              <Text style={[styles.summaryVal, { color: colors.textPrimary }]}>
                {formatDZD(totalAmount)} DZD
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text
                style={[styles.summaryLabel, { color: colors.textSecondary }]}
              >
                Delivery
              </Text>
              <Text style={[styles.summaryVal, { color: colors.success }]}>
                Free
              </Text>
            </View>
            <View
              style={[
                styles.divider,
                { backgroundColor: colors.border },
              ]}
            />
            <View style={styles.summaryRow}>
              <Text style={[styles.totalLabel, { color: colors.textPrimary }]}>
                Total
              </Text>
              <Text style={[styles.totalVal, { color: colors.textPrimary }]}>
                {formatDZD(totalAmount)} DZD
              </Text>
            </View>

            <Pressable
              onPress={handleCheckout}
              style={({ pressed }) => [
                styles.checkoutBtn,
                {
                  backgroundColor: colors.accent,
                  opacity: pressed ? 0.88 : 1,
                },
              ]}
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={colors.accentText}
              />
              <Text
                style={[styles.checkoutText, { color: colors.accentText }]}
              >
                Place Order
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 13,
    marginTop: 2,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 18,
    gap: 12,
  },
  itemCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  thumbWrap: {
    width: 78,
    height: 78,
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  itemName: {
    fontSize: 14.5,
    fontWeight: '700',
    flex: 1,
  },
  itemUnit: {
    fontSize: 12,
    marginTop: 2,
  },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
  },
  stepBtn: {
    width: 30,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    minWidth: 26,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
  },
  lineTotal: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  summaryCard: {
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 13.5,
  },
  summaryVal: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '800',
  },
  checkoutBtn: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  checkoutText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  centerState: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  stateCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  successCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  stateTitle: {
    fontSize: 19,
    fontWeight: '800',
  },
  orderRefText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  stateSub: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
  },
  primaryBtn: {
    marginTop: 8,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 13,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
