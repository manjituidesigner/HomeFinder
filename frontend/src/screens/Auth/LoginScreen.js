import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { login } from '../../services/authService';
import { setAuthSession } from '../../services/authStorage';

const LoginScreen = ({ navigation }) => {
  const [countryCode] = useState('+91');
  const [mobileNumber, setMobileNumber] = useState('');
  const [pin, setPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const normalizeIndianPhone = (cc, localNumber) => {
    const digits = String(localNumber || '').replace(/\D/g, '');
    const normalizedCc = String(cc || '').trim();
    if (!normalizedCc.startsWith('+')) return null;
    if (digits.length !== 10) return null;
    return `${normalizedCc}${digits}`;
  };

  const handleLogin = async () => {
    if (isSubmitting) return;
    setMessage({ type: '', text: '' });
    setIsSubmitting(true);
    try {
      const normalizedPhone = normalizeIndianPhone(countryCode, mobileNumber);
      if (!normalizedPhone) {
        setMessage({ type: 'error', text: 'Enter a valid 10-digit mobile number.' });
        setIsSubmitting(false);
        return;
      }

      if (!pin || String(pin).length < 4) {
        setMessage({ type: 'error', text: 'Enter your PIN.' });
        setIsSubmitting(false);
        return;
      }

      const res = await login({ phone: normalizedPhone, pin: String(pin) });
      if (!res?.token) {
        throw new Error('Login succeeded but no token was returned.');
      }

      setMessage({ type: 'success', text: 'Login successful! Redirecting...' });
      await setAuthSession(res.token, res.user);
    } catch (error) {
      const backendMessage = error?.response?.data?.error;
      setMessage({ type: 'error', text: backendMessage || error?.message || 'Login failed' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <LinearGradient
      colors={['#FDFBF9', '#F5F0FF', '#EFE8FF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
            {/* Top Brand Bar */}
            <View style={styles.brandHeader}>
              <View style={styles.brandLeft}>
                <LinearGradient colors={['#8B5CF6', '#6D28D9']} style={styles.brandLogoBox}>
                  <MaterialIcons name="home-work" size={20} color="#FFFFFF" />
                </LinearGradient>
                <View>
                  <Text style={styles.brandTitle}>Rently</Text>
                  <Text style={styles.brandSubtitle}>HomeFinder</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.guestBadge}
                onPress={() => navigation.navigate('Register')}
                activeOpacity={0.8}
              >
                <MaterialIcons name="hotel" size={14} color="#6D28D9" />
                <Text style={styles.guestBadgeText}>1-Day Guest</Text>
              </TouchableOpacity>
            </View>

            {/* Main Card */}
            <View style={styles.card}>
              <View style={styles.titleContainer}>
                <Text style={styles.title}>Welcome Back</Text>
                <Text style={styles.subtitle}>
                  Sign in with your phone number to manage rentals, bids, and verified stays.
                </Text>
              </View>

              {message.text ? (
                <View style={[styles.messageBox, message.type === 'error' ? styles.errorBox : styles.successBox]}>
                  <MaterialIcons
                    name={message.type === 'error' ? 'error-outline' : 'check-circle'}
                    size={18}
                    color={message.type === 'error' ? '#DC2626' : '#059669'}
                  />
                  <Text style={[styles.messageText, message.type === 'error' ? styles.errorText : styles.successText]}>
                    {message.text}
                  </Text>
                </View>
              ) : null}

              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Mobile Number</Text>
                  <View style={styles.phoneRow}>
                    <View style={styles.countryCodeContainer}>
                      <Text style={styles.countryCodeText}>{countryCode}</Text>
                    </View>
                    <TextInput
                      style={styles.mobileInput}
                      placeholder="98765 43210"
                      placeholderTextColor="#A1A1AA"
                      value={mobileNumber}
                      onChangeText={setMobileNumber}
                      keyboardType="phone-pad"
                      maxLength={10}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <View style={styles.passwordHeader}>
                    <Text style={styles.label}>PIN</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
                      <Text style={styles.forgotPassword}>Forgot PIN?</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.passwordInputContainer}>
                    <MaterialIcons name="lock-outline" size={18} color="#71717A" style={{ marginRight: 10 }} />
                    <TextInput
                      style={styles.pinInput}
                      placeholder="Enter your PIN"
                      placeholderTextColor="#A1A1AA"
                      value={pin}
                      onChangeText={setPin}
                      keyboardType="numeric"
                      maxLength={6}
                      secureTextEntry={!showPassword}
                    />
                    <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)}>
                      <MaterialIcons
                        name={showPassword ? 'visibility' : 'visibility-off'}
                        size={20}
                        color="#71717A"
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              <TouchableOpacity
                onPress={handleLogin}
                activeOpacity={0.85}
                disabled={isSubmitting}
                style={{ marginTop: 8 }}
              >
                <LinearGradient
                  colors={['#8B5CF6', '#6D28D9']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.loginButton, isSubmitting && { opacity: 0.7 }]}
                >
                  <Text style={styles.loginButtonText}>
                    {isSubmitting ? 'Signing In...' : 'Sign In'}
                  </Text>
                  {!isSubmitting && (
                    <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" style={{ marginLeft: 8 }} />
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.dividerRow}>
                <Text style={styles.guestPromptText}>Looking for a 1-day room?</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                  <Text style={styles.guestLinkText}>Create Account →</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Don&apos;t have an account?{' '}
                <Text style={styles.signUpText} onPress={() => navigation.navigate('Register')}>
                  Sign up
                </Text>
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const fontFamilyInter = Platform.OS === 'web' ? '"Inter", sans-serif' : 'System';

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  contentContainer: {
    flexGrow: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  brandHeader: {
    width: '100%',
    maxWidth: 420,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandLogoBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  brandTitle: {
    fontFamily: fontFamilyInter,
    fontSize: 18,
    fontWeight: '800',
    color: '#18181B',
    lineHeight: 20,
  },
  brandSubtitle: {
    fontFamily: fontFamilyInter,
    fontSize: 12,
    fontWeight: '500',
    color: '#71717A',
  },
  guestBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5EFEA',
    borderWidth: 1,
    borderColor: '#E7DFD8',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  guestBadgeText: {
    fontFamily: fontFamilyInter,
    fontSize: 12,
    fontWeight: '600',
    color: '#3F3F46',
    marginLeft: 6,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: '#EFE9E4',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 28,
    elevation: 6,
  },
  titleContainer: {
    marginBottom: 22,
  },
  title: {
    fontFamily: fontFamilyInter,
    fontSize: 28,
    fontWeight: '800',
    color: '#18181B',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: fontFamilyInter,
    fontSize: 14,
    color: '#71717A',
    lineHeight: 20,
  },
  messageBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  errorBox: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  successBox: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  messageText: { fontSize: 13, fontWeight: '500', marginLeft: 8, flex: 1 },
  errorText: { color: '#DC2626' },
  successText: { color: '#059669' },
  form: { marginBottom: 16 },
  inputGroup: { marginBottom: 16 },
  label: {
    fontFamily: fontFamilyInter,
    fontSize: 13,
    fontWeight: '600',
    color: '#27272A',
    marginBottom: 8,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF7F5',
    borderWidth: 1,
    borderColor: '#E7DFD8',
    borderRadius: 14,
    height: 52,
    overflow: 'hidden',
  },
  countryCodeContainer: {
    paddingHorizontal: 14,
    height: '100%',
    justifyContent: 'center',
    backgroundColor: '#F3ECE6',
    borderRightWidth: 1,
    borderRightColor: '#E7DFD8',
  },
  countryCodeText: {
    fontFamily: fontFamilyInter,
    fontSize: 15,
    fontWeight: '700',
    color: '#18181B',
  },
  mobileInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#18181B',
    fontWeight: '500',
  },
  passwordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  forgotPassword: {
    fontFamily: fontFamilyInter,
    fontSize: 13,
    fontWeight: '600',
    color: '#7C3AED',
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF7F5',
    borderWidth: 1,
    borderColor: '#E7DFD8',
    borderRadius: 14,
    height: 52,
    paddingHorizontal: 14,
  },
  pinInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: '#18181B',
    fontWeight: '500',
  },
  eyeIcon: { padding: 4 },
  loginButton: {
    height: 54,
    borderRadius: 27,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 5,
  },
  loginButtonText: {
    fontFamily: fontFamilyInter,
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dividerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F4EFEA',
  },
  guestPromptText: {
    fontSize: 12,
    color: '#71717A',
  },
  guestLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#18181B',
  },
  footer: {
    marginTop: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#71717A',
  },
  signUpText: {
    fontWeight: '700',
    color: '#7C3AED',
  },
});

export default LoginScreen;
