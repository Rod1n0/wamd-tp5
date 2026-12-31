import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../services/api';
import ErrorBanner from '../components/ErrorBanner';

export default function AccountScreen({ navigation }) {
  const { theme, toggleTheme } = useTheme();
  const { colors, isDark } = theme;
  const {
    user,
    isAuthenticated,
    sessionNotice,
    dismissNotice,
    login,
    register,
    logout,
  } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');

    if (mode === 'register' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
        });
      } else {
        await login({
          email: email.trim(),
          password,
        });
      }
      setPassword('');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'DZ';

  if (isAuthenticated) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.bg }]}
        edges={['top']}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>
            Account
          </Text>

          {/* Profile Card */}
          <View
            style={[
              styles.profileCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View
              style={[styles.avatar, { backgroundColor: colors.brandSoft }]}
            >
              <Text style={[styles.avatarText, { color: colors.brand }]}>
                {initials}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: colors.textPrimary }]}>
                {user.name}
              </Text>
              <Text
                style={[styles.profileEmail, { color: colors.textSecondary }]}
              >
                {user.email}
              </Text>
              <View
                style={[
                  styles.jwtBadge,
                  { backgroundColor: colors.successBg },
                ]}
              >
                <Ionicons
                  name="shield-checkmark"
                  size={12}
                  color={colors.success}
                />
                <Text style={[styles.jwtBadgeText, { color: colors.success }]}>
                  JWT Authenticated
                </Text>
              </View>
            </View>
          </View>

          {/* Quick Actions */}
          <View
            style={[
              styles.menuCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Pressable
              onPress={() => navigation.navigate('ProductForm')}
              style={({ pressed }) => [
                styles.menuRow,
                {
                  borderBottomColor: colors.border,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <View style={styles.menuLeft}>
                <View
                  style={[
                    styles.menuIconWrap,
                    { backgroundColor: colors.brandSoft },
                  ]}
                >
                  <Ionicons name="add-circle" size={18} color={colors.brand} />
                </View>
                <View>
                  <Text
                    style={[styles.menuTitle, { color: colors.textPrimary }]}
                  >
                    Create New Product
                  </Text>
                  <Text
                    style={[styles.menuSub, { color: colors.textSecondary }]}
                  >
                    Protected POST /api/products
                  </Text>
                </View>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textMuted}
              />
            </Pressable>

            <Pressable
              onPress={toggleTheme}
              style={({ pressed }) => [
                styles.menuRow,
                {
                  borderBottomColor: colors.border,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <View style={styles.menuLeft}>
                <View
                  style={[
                    styles.menuIconWrap,
                    { backgroundColor: colors.surfaceElevated },
                  ]}
                >
                  <Ionicons
                    name={isDark ? 'sunny-outline' : 'moon-outline'}
                    size={18}
                    color={colors.textPrimary}
                  />
                </View>
                <View>
                  <Text
                    style={[styles.menuTitle, { color: colors.textPrimary }]}
                  >
                    Appearance
                  </Text>
                  <Text
                    style={[styles.menuSub, { color: colors.textSecondary }]}
                  >
                    Currently {isDark ? 'Obsidian Dark' : 'Pearl Light'}
                  </Text>
                </View>
              </View>
              <Ionicons
                name="swap-horizontal"
                size={18}
                color={colors.textMuted}
              />
            </Pressable>

            <View style={[styles.menuRow, { borderBottomWidth: 0 }]}>
              <View style={styles.menuLeft}>
                <View
                  style={[
                    styles.menuIconWrap,
                    { backgroundColor: colors.surfaceElevated },
                  ]}
                >
                  <Ionicons
                    name="server-outline"
                    size={18}
                    color={colors.textPrimary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.menuTitle, { color: colors.textPrimary }]}
                  >
                    Backend REST API
                  </Text>
                  <Text
                    style={[styles.menuSub, { color: colors.textSecondary }]}
                    numberOfLines={1}
                  >
                    {API_BASE_URL}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <Pressable
            onPress={logout}
            style={({ pressed }) => [
              styles.logoutBtn,
              {
                backgroundColor: colors.dangerBg,
                borderColor: colors.dangerBorder,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Ionicons name="log-out-outline" size={18} color={colors.danger} />
            <Text style={[styles.logoutText, { color: colors.danger }]}>
              Sign Out
            </Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bg }]}
      edges={['top']}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.authHeader}>
            <View
              style={[styles.brandBadge, { backgroundColor: colors.brandSoft }]}
            >
              <Ionicons name="lock-closed" size={22} color={colors.brand} />
            </View>
            <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </Text>
            <Text style={[styles.authSub, { color: colors.textSecondary }]}>
              Sign in with JWT to add, edit, and manage products in the DzTech
              catalog.
            </Text>
          </View>

          {/* Segmented Toggle */}
          <View
            style={[
              styles.segmentWrap,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Pressable
              onPress={() => {
                setError('');
                setMode('login');
              }}
              style={[
                styles.segmentBtn,
                mode === 'login' && { backgroundColor: colors.accent },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  {
                    color:
                      mode === 'login'
                        ? colors.accentText
                        : colors.textSecondary,
                  },
                ]}
              >
                Sign In
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setError('');
                setMode('register');
              }}
              style={[
                styles.segmentBtn,
                mode === 'register' && { backgroundColor: colors.accent },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  {
                    color:
                      mode === 'register'
                        ? colors.accentText
                        : colors.textSecondary,
                  },
                ]}
              >
                Register
              </Text>
            </Pressable>
          </View>

          {sessionNotice ? (
            <ErrorBanner
              message={sessionNotice}
              onRetry={dismissNotice}
              retryLabel="Dismiss"
            />
          ) : null}

          {error ? <ErrorBanner message={error} /> : null}

          {/* Form Card */}
          <View
            style={[
              styles.formCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {mode === 'register' && (
              <View style={styles.fieldGroup}>
                <Text
                  style={[styles.fieldLabel, { color: colors.textSecondary }]}
                >
                  Full Name
                </Text>
                <View
                  style={[
                    styles.inputWrap,
                    {
                      backgroundColor: colors.bg,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="person-outline"
                    size={17}
                    color={colors.textMuted}
                  />
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="e.g. Farouk Boudissa"
                    placeholderTextColor={colors.textMuted}
                    style={[styles.input, { color: colors.textPrimary }]}
                    autoCapitalize="words"
                  />
                </View>
              </View>
            )}

            <View style={styles.fieldGroup}>
              <Text
                style={[styles.fieldLabel, { color: colors.textSecondary }]}
              >
                Email Address
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  { backgroundColor: colors.bg, borderColor: colors.border },
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={17}
                  color={colors.textMuted}
                />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { color: colors.textPrimary }]}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text
                style={[styles.fieldLabel, { color: colors.textSecondary }]}
              >
                Password
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  { backgroundColor: colors.bg, borderColor: colors.border },
                ]}
              >
                <Ionicons
                  name="key-outline"
                  size={17}
                  color={colors.textMuted}
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Minimum 6 characters"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { color: colors.textPrimary }]}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <Pressable
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={8}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color={colors.textMuted}
                  />
                </Pressable>
              </View>
            </View>

            <Pressable
              onPress={handleSubmit}
              disabled={submitting}
              style={({ pressed }) => [
                styles.submitBtn,
                {
                  backgroundColor: colors.accent,
                  opacity: pressed || submitting ? 0.8 : 1,
                },
              ]}
            >
              {submitting ? (
                <ActivityIndicator size="small" color={colors.accentText} />
              ) : (
                <Text
                  style={[styles.submitText, { color: colors.accentText }]}
                >
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                </Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 32,
  },
  screenTitle: {
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  authHeader: {
    marginBottom: 18,
    gap: 6,
  },
  brandBadge: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  authSub: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  segmentWrap: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  formCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    gap: 14,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
  },
  submitBtn: {
    marginTop: 6,
    height: 50,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    fontSize: 15,
    fontWeight: '700',
  },
  profileCard: {
    marginTop: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '800',
  },
  profileInfo: {
    flex: 1,
    gap: 3,
  },
  profileName: {
    fontSize: 17,
    fontWeight: '800',
  },
  profileEmail: {
    fontSize: 13,
  },
  jwtBadge: {
    alignSelf: 'flex-start',
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  jwtBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  menuCard: {
    borderWidth: 1,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 18,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    gap: 12,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  menuIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  menuSub: {
    fontSize: 12,
    marginTop: 1,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
  },
  logoutText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
});
