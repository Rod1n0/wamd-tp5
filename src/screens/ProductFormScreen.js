import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { normalizeProduct } from '../theme/theme';
import ErrorBanner from '../components/ErrorBanner';

const CATEGORIES = ['Laptops', 'Monitors', 'Peripherals', 'Audio', 'Components'];

export default function ProductFormScreen({ route, navigation }) {
  const initialProduct = normalizeProduct(route.params?.product);
  const isEditing = Boolean(initialProduct);

  const { theme } = useTheme();
  const { colors } = theme;
  const { token, handleAuthExpired } = useAuth();

  const [name, setName] = useState(initialProduct?.name || '');
  const [category, setCategory] = useState(initialProduct?.category || 'Laptops');
  const [price, setPrice] = useState(
    initialProduct?.price !== undefined ? String(initialProduct.price) : ''
  );
  const [originalPrice, setOriginalPrice] = useState(
    initialProduct?.originalPrice ? String(initialProduct.originalPrice) : ''
  );
  const [stock, setStock] = useState(
    initialProduct?.stock !== undefined ? String(initialProduct.stock) : '10'
  );
  const [specs, setSpecs] = useState(initialProduct?.specs || '');
  const [imageUrl, setImageUrl] = useState(initialProduct?.imageUrl || '');
  const [description, setDescription] = useState(
    initialProduct?.description || ''
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    setError('');

    if (!name.trim() || !description.trim() || !imageUrl.trim() || !price.trim()) {
      setError('Please fill in Name, Price, Image URL, and Description.');
      return;
    }

    const numericPrice = Number(price);
    const numericStock = Number(stock || 0);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setError('Price must be a valid non-negative number.');
      return;
    }

    const payload = {
      name: name.trim(),
      category: category.trim(),
      price: numericPrice,
      originalPrice: originalPrice.trim() ? Number(originalPrice) : null,
      stock: Number.isNaN(numericStock) ? 10 : numericStock,
      specs: specs.trim(),
      imageUrl: imageUrl.trim(),
      description: description.trim(),
    };

    setSaving(true);
    try {
      if (isEditing) {
        await api.updateProduct(initialProduct.id, payload, token);
      } else {
        await api.createProduct(payload, token);
      }
      navigation.goBack();
    } catch (err) {
      if (err.status === 401) {
        await handleAuthExpired();
        navigation.goBack();
      } else {
        setError(err.message || 'Failed to save product.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bg }]}
      edges={['top', 'bottom']}
    >
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[
            styles.closeBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="close" size={20} color={colors.textPrimary} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerLabel, { color: colors.brand }]}>
            {isEditing ? 'PUT /api/products/:id' : 'POST /api/products'}
          </Text>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            {isEditing ? 'Edit Product' : 'New Product'}
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {error ? <ErrorBanner message={error} /> : null}

          {imageUrl.trim().startsWith('http') && (
            <View
              style={[
                styles.previewWrap,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Image
                source={{ uri: imageUrl.trim() }}
                style={styles.previewImg}
                resizeMode="cover"
              />
            </View>
          )}

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Product Name *
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. MacBook Pro 14 M3 Pro"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Category *
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catRow}
            >
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[
                      styles.catChip,
                      {
                        backgroundColor: active ? colors.accent : colors.surface,
                        borderColor: active ? colors.accent : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.catText,
                        {
                          color: active
                            ? colors.accentText
                            : colors.textSecondary,
                        },
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.row2}>
            <View style={[styles.fieldGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Price (DZD) *
              </Text>
              <TextInput
                value={price}
                onChangeText={setPrice}
                placeholder="245000"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
              />
            </View>
            <View style={[styles.fieldGroup, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Original Price
              </Text>
              <TextInput
                value={originalPrice}
                onChangeText={setOriginalPrice}
                placeholder="Optional"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Stock Quantity
            </Text>
            <TextInput
              value={stock}
              onChangeText={setStock}
              placeholder="10"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Hardware Specifications
            </Text>
            <TextInput
              value={specs}
              onChangeText={setSpecs}
              placeholder="M3 Pro · 18GB Unified · 512GB NVMe"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Image URL *
            </Text>
            <TextInput
              value={imageUrl}
              onChangeText={setImageUrl}
              placeholder="https://images.unsplash.com/..."
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Description *
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Detailed product overview..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              style={[
                styles.input,
                styles.textArea,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
            />
          </View>

          <Pressable
            onPress={handleSave}
            disabled={saving}
            style={({ pressed }) => [
              styles.saveBtn,
              {
                backgroundColor: colors.accent,
                opacity: pressed || saving ? 0.8 : 1,
              },
            ]}
          >
            {saving ? (
              <ActivityIndicator size="small" color={colors.accentText} />
            ) : (
              <Text style={[styles.saveText, { color: colors.accentText }]}>
                {isEditing ? 'Save Changes' : 'Create Product'}
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  scrollContent: {
    padding: 18,
    gap: 14,
    paddingBottom: 34,
  },
  previewWrap: {
    height: 150,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  previewImg: {
    width: '100%',
    height: '100%',
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    height: 46,
    fontSize: 14,
  },
  textArea: {
    height: 92,
    paddingTop: 12,
  },
  row2: {
    flexDirection: 'row',
    gap: 10,
  },
  catRow: {
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  catText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  saveBtn: {
    marginTop: 8,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
