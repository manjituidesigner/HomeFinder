import React, { useState, useRef, useEffect } from 'react';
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
import { register } from '../../services/authService';

const ROLES = [
  {
    key: 'tenant',
    label: 'Tenant',
    desc: 'Find rentals or homes to buy, place bids, and sign agreements.',
    icon: 'vpn-key',
    color: '#7C3AED',
  },
  {
    key: 'owner',
    label: 'Owner',
    desc: 'List rooms or flats, review tenant history, track rent & reminders.',
    icon: 'apartment',
    color: '#6D28D9',
  },
  {
    key: 'broker',
    label: 'Broker',
    desc: 'Manage client portfolios, facilitate deals, and build verified ratings.',
    icon: 'handshake',
    color: '#0D9488',
  },
  {
    key: 'admin',
    label: 'Admin',
    desc: 'Manage platform listings, verifications, and community safety.',
    icon: 'admin-panel-settings',
    color: '#D97706',
  },
];

const RegisterScreen = ({ navigation }) => {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    pin: '',
    role: 'tenant',
  });
  const scrollViewRef = useRef();

  useEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: 0, animated: true });
    }
  }, [step]);

  const handleNext = () => {
    if (step === 1) {
      if (!formData.name || !formData.phone || !formData.pin) {
        setErrorMessage('Please enter your name, phone, and PIN');
        return;
      }
      if (String(formData.pin).length < 4) {
        setErrorMessage('PIN must be at least 4 digits');
        return;
      }
      setErrorMessage('');
      setStep(2);
    } else if (step === 2) {
      handleRegister();
    }
  };

  const handleRegister = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setErrorMessage('');
    try {
      const hasPhone = String(formData.phone || '').trim().length > 0;
      if (!hasPhone) {
        setErrorMessage('Please enter your phone number');
        setIsLoading(false);
        return;
      }

      const normalizedCountryCode = String(countryCode).trim();
      const normalizedLocalPhone = String(formData.phone).trim().replace(/\D/g, '');
      const combinedPhone = `${normalizedCountryCode}${normalizedLocalPhone}`;

      const userData = {
        name: formData.name.trim(),
        phone: combinedPhone,
        password: formData.pin,
        role: formData.role || 'tenant',
        otpVia: 'sms',
      };

      const res = await register(userData);

      navigation.navigate('OtpVerification', {
        from: 'register',
        userData,
        otpVia: res?.otpVia || 'sms',
        devOtp: res?.devOtp,
      });
    } catch (error) {
      const errorMsg = error?.response?.data?.error || error?.message || 'Registration failed.';
      setErrorMessage(errorMsg);
    } finally {
      setIsLoading(false);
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
          <ScrollView
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
            ref={scrollViewRef}
          >
            <View style={styles.shell}>
              {/* Top Navigation + Step Indicator */}
              <View style={styles.topRow}>
                <TouchableOpacity
                  style={styles.circleBackBtn}
                  onPress={() => (step === 2 ? setStep(1) : navigation.goBack())}
                  activeOpacity={0.8}
                >
                  <MaterialIcons name="arrow-back" size={20} color="#18181B" />
                </TouchableOpacity>
                <View style={styles.stepPill}>
                  <Text style={styles.stepPillText}>Step {step} of 2</Text>
                </View>
              </View>

              {/* Progress Bars */}
              <View style={styles.progressBars}>
                <View style={[styles.progressSegment, styles.progressActive]} />
                <View style={[styles.progressSegment, step === 2 && styles.progressActive]} />
              </View>

              {step === 1 ? (
                <View style={styles.card}>
                  <View style={styles.titleContainer}>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>
                      Register with your phone number to start renting or managing properties.
                    </Text>
                  </View>

                  {errorMessage ? (
                    <View style={styles.errorContainer}>
                      <MaterialIcons name="error-outline" size={18} color="#DC2626" />
                      <Text style={styles.errorText}>{errorMessage}</Text>
                    </View>
                  ) : null}

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Full Name</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="John Doe"
                      placeholderTextColor="#A1A1AA"
                      value={formData.name}
                      onChangeText={(text) => setFormData({ ...formData, name: text })}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Mobile Number</Text>
                    <View style={styles.phoneRow}>
                      <View style={styles.countryCodeContainer}>
                        <TextInput
                          style={styles.countryCodeText}
                          placeholder="+91"
                          placeholderTextColor="#A1A1AA"
                          value={countryCode}
                          onChangeText={setCountryCode}
                          keyboardType="phone-pad"
                        />
                      </View>
                      <TextInput
                        style={styles.mobileInput}
                        placeholder="98765 43210"
                        placeholderTextColor="#A1A1AA"
                        value={formData.phone}
                        onChangeText={(text) => setFormData({ ...formData, phone: text })}
                        keyboardType="phone-pad"
                        maxLength={10}
                      />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Set 6-Digit PIN</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter 6-digit PIN"
                      placeholderTextColor="#A1A1AA"
                      value={formData.pin}
                      onChangeText={(text) => setFormData({ ...formData, pin: text })}
                      keyboardType="numeric"
                      maxLength={6}
                      secureTextEntry
                    />
                  </View>
                </View>
              ) : (
                <View>
                  <View style={styles.titleContainer}>
                    <Text style={styles.title}>Choose Your Path</Text>
                    <Text style={styles.subtitle}>Select how you want to use Rently today.</Text>
                  </View>

                  {errorMessage ? (
                    <View style={styles.errorContainer}>
                      <MaterialIcons name="error-outline" size={18} color="#DC2626" />
                      <Text style={styles.errorText}>{errorMessage}</Text>
                    </View>
                  ) : null}

                  <View style={styles.rolesContainer}>
                    {ROLES.map((role) => {
                      const isSelected = formData.role === role.key;
                      return (
                        <TouchableOpacity
                          key={role.key}
                          style={[styles.roleCard, isSelected && styles.selectedRole]}
                          onPress={() => setFormData({ ...formData, role: role.key })}
                          activeOpacity={0.8}
                        >
                          <View
                            style={[
                              styles.roleIcon,
                              { backgroundColor: isSelected ? '#7C3AED' : '#F3ECE6' },
                            ]}
                          >
                            <MaterialIcons
                              name={role.icon}
                              size={22}
                              color={isSelected ? '#FFFFFF' : '#52525B'}
                            />
                          </View>
                          <View style={styles.roleContent}>
                            <Text style={[styles.roleTitle, isSelected && { color: '#6D28D9' }]}>
                              {role.label}
                            </Text>
                            <Text style={styles.roleDesc}>{role.desc}</Text>
                          </View>
                          {isSelected ? (
                            <MaterialIcons name="check-circle" size={22} color="#7C3AED" />
                          ) : (
                            <View style={styles.radioEmpty} />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              <View style={styles.footer}>
                <TouchableOpacity onPress={handleNext} activeOpacity={0.85} disabled={isLoading}>
                  <LinearGradient
                    colors={['#8B5CF6', '#6D28D9']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.nextButton, isLoading && { opacity: 0.7 }]}
                  >
                    <Text style={styles.nextText}>
                      {isLoading
                        ? 'Processing...'
                        : step === 1
                        ? 'Continue'
                        : 'Complete Registration'}
                    </Text>
                    {!isLoading && (
                      <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" style={{ marginLeft: 8 }} />
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                <View style={styles.loginContainer}>
                  <Text style={styles.loginText}>
                    Already registered?{' '}
                    <Text style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
                      Sign in
                    </Text>
                  </Text>
                </View>
              </View>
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
    alignItems: 'center',
    padding: 20,
    paddingBottom: 32,
  },
  shell: {
    width: '100%',
    maxWidth: 420,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  circleBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7DFD8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepPill: {
    backgroundColor: '#F3ECE6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  stepPillText: {
    fontFamily: fontFamilyInter,
    fontSize: 12,
    fontWeight: '600',
    color: '#52525B',
  },
  progressBars: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5DDD6',
  },
  progressActive: {
    backgroundColor: '#7C3AED',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#EFE9E4',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 4,
  },
  titleContainer: {
    marginBottom: 20,
  },
  title: {
    fontFamily: fontFamilyInter,
    fontSize: 26,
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
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontFamily: fontFamilyInter,
    fontSize: 13,
    fontWeight: '600',
    color: '#27272A',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FAF7F5',
    borderWidth: 1,
    borderColor: '#E7DFD8',
    borderRadius: 14,
    height: 50,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#18181B',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF7F5',
    borderWidth: 1,
    borderColor: '#E7DFD8',
    borderRadius: 14,
    height: 50,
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
    fontSize: 15,
    fontWeight: '700',
    color: '#18181B',
    minWidth: 32,
  },
  mobileInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#18181B',
  },
  rolesContainer: {
    gap: 12,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#EFE9E4',
  },
  selectedRole: {
    borderColor: '#7C3AED',
    backgroundColor: '#FAF7FF',
  },
  roleIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  roleContent: {
    flex: 1,
    marginRight: 10,
  },
  roleTitle: {
    fontFamily: fontFamilyInter,
    fontSize: 16,
    fontWeight: '700',
    color: '#18181B',
    marginBottom: 2,
  },
  roleDesc: {
    fontFamily: fontFamilyInter,
    fontSize: 12,
    color: '#71717A',
    lineHeight: 16,
  },
  radioEmpty: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#D4D4D8',
  },
  footer: {
    marginTop: 24,
  },
  nextButton: {
    height: 54,
    borderRadius: 27,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 5,
  },
  nextText: {
    fontFamily: fontFamilyInter,
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  loginContainer: {
    marginTop: 18,
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
    color: '#71717A',
  },
  loginLink: {
    fontWeight: '700',
    color: '#7C3AED',
  },
});

export default RegisterScreen;
