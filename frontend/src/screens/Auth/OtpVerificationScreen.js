import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import {
  verifySignupOtp,
  forgotPasswordVerifyOtp,
  register,
  forgotPasswordInitiate,
} from '../../services/authService';

const OtpVerificationScreen = ({ navigation, route }) => {
  const OTP_LENGTH = 6;
  const [otpCode, setOtpCode] = useState(Array(OTP_LENGTH).fill(''));
  const [timer, setTimer] = useState(45);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isVerifying, setIsVerifying] = useState(false);
  const otpRefs = Array.from({ length: OTP_LENGTH }, () => useRef());

  const { from, userData, forgotPayload, devOtp } = route.params || {};
  const [displayOtp, setDisplayOtp] = useState(devOtp || '');
  const otpVia = 'sms';

  const targetPhone = from === 'forgot' ? forgotPayload?.phone : userData?.phone;

  const normalizePhoneForApi = (value) => {
    const sanitized = String(value || '').trim().replace(/[^\d+]/g, '');
    if (!sanitized) return undefined;
    return sanitized.startsWith('+') ? sanitized : undefined;
  };

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleOtpChange = (text, index) => {
    const next = [...otpCode];
    next[index] = text;
    setOtpCode(next);
    if (text && index < OTP_LENGTH - 1) {
      otpRefs[index + 1]?.current?.focus?.();
    }
  };

  const handleOtpKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otpCode[index] && index > 0) {
      otpRefs[index - 1]?.current?.focus?.();
    }
  };

  const fillDisplayOtp = () => {
    if (!displayOtp) return;
    const digits = String(displayOtp).slice(0, OTP_LENGTH).split('');
    while (digits.length < OTP_LENGTH) digits.push('');
    setOtpCode(digits);
  };

  const handleVerifyOTP = async () => {
    if (isVerifying) return;
    setMessage({ type: '', text: '' });

    if (otpCode.includes('')) {
      setMessage({ type: 'error', text: 'Please enter the complete 6-digit OTP' });
      return;
    }

    setIsVerifying(true);
    try {
      if (from === 'forgot') {
        const normalizedPhone = normalizePhoneForApi(forgotPayload?.phone);
        const res = await forgotPasswordVerifyOtp({
          phone: normalizedPhone,
          otpVia,
          otp: otpCode.join(''),
        });
        setMessage({ type: 'success', text: 'OTP Verified! Redirecting...' });
        setTimeout(() => {
          navigation.navigate('ResetPassword', {
            phone: res.phone || normalizedPhone,
            resetToken: res.resetToken,
          });
        }, 1200);
        return;
      }

      const normalizedPhone = normalizePhoneForApi(userData?.phone);
      const res = await verifySignupOtp({
        ...(userData || {}),
        phone: normalizedPhone,
        otpVia,
        otp: otpCode.join(''),
      });
      setMessage({ type: 'success', text: 'OTP Verified! Redirecting...' });
      setTimeout(() => {
        navigation.navigate('Success', { user: res.user, token: res.token });
      }, 1200);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error?.response?.data?.error || error?.message || 'OTP verification failed',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const resendOTP = async () => {
    setMessage({ type: '', text: '' });
    try {
      if (from === 'forgot') {
        const normalizedPhone = normalizePhoneForApi(forgotPayload?.phone);
        const res = await forgotPasswordInitiate({ phone: normalizedPhone, otpVia });
        if (res?.devOtp) setDisplayOtp(res.devOtp);
      } else {
        const normalizedPhone = normalizePhoneForApi(userData?.phone);
        const res = await register({ ...(userData || {}), phone: normalizedPhone, otpVia });
        if (res?.devOtp) setDisplayOtp(res.devOtp);
      }
      setTimer(45);
      setMessage({ type: 'success', text: 'A new OTP has been sent' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error?.response?.data?.error || error?.message || 'Failed to resend OTP',
      });
    }
  };

  const handleKeyPress = (key) => {
    if (key === 'backspace') {
      const next = [...otpCode];
      for (let i = next.length - 1; i >= 0; i--) {
        if (next[i] !== '') {
          next[i] = '';
          break;
        }
      }
      setOtpCode(next);
    } else if (key !== '') {
      const next = [...otpCode];
      for (let i = 0; i < next.length; i++) {
        if (next[i] === '') {
          next[i] = key.toString();
          break;
        }
      }
      setOtpCode(next);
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
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.shell}>
            {/* Top Bar */}
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.circleBackBtn}
                onPress={() => navigation.goBack()}
                activeOpacity={0.8}
              >
                <MaterialIcons name="arrow-back" size={20} color="#18181B" />
              </TouchableOpacity>
              <View style={styles.smsPill}>
                <Text style={styles.smsPillText}>SMS Verification</Text>
              </View>
            </View>

            {/* Fallback OTP Banner */}
            {displayOtp ? (
              <TouchableOpacity style={styles.devOtpBanner} onPress={fillDisplayOtp} activeOpacity={0.85}>
                <MaterialIcons name="sms" size={18} color="#6D28D9" />
                <Text style={styles.devOtpText}>
                  OTP Code: <Text style={styles.devOtpCode}>{displayOtp}</Text> (Tap to auto-fill)
                </Text>
              </TouchableOpacity>
            ) : null}

            {/* Title */}
            <View style={styles.titleContainer}>
              <Text style={styles.title}>Verify OTP</Text>
              <Text style={styles.subtitle}>
                {from === 'forgot'
                  ? `Enter the 6-digit security code sent to ${targetPhone || 'your phone'} to reset your PIN.`
                  : `Enter the 6-digit security code sent to ${targetPhone || 'your phone'}.`}
              </Text>
            </View>

            {/* 6-Digit Inputs */}
            <View style={styles.otpInputs}>
              {otpCode.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={otpRefs[index]}
                  style={[styles.otpInput, digit ? styles.otpInputFilled : null]}
                  value={digit}
                  onChangeText={(text) => handleOtpChange(text, index)}
                  onKeyPress={(e) => handleOtpKeyPress(e, index)}
                  keyboardType="numeric"
                  maxLength={1}
                  autoFocus={index === 0}
                />
              ))}
            </View>

            {/* Resend Row */}
            <View style={styles.resendRow}>
              <Text style={styles.resendText}>Didn&apos;t receive the code?</Text>
              <TouchableOpacity onPress={resendOTP} disabled={timer > 0} style={styles.timerRow}>
                <MaterialIcons name="schedule" size={16} color={timer > 0 ? '#7C3AED' : '#6D28D9'} />
                <Text style={[styles.resendButton, timer > 0 && styles.timerActive]}>
                  {timer > 0 ? `Resend in 00:${timer.toString().padStart(2, '0')}` : 'Resend OTP'}
                </Text>
              </TouchableOpacity>
            </View>

            {message.text ? (
              <View style={[styles.messageBox, message.type === 'error' ? styles.errorBox : styles.successBox]}>
                <MaterialIcons
                  name={message.type === 'error' ? 'error-outline' : 'check-circle-outline'}
                  size={18}
                  color={message.type === 'error' ? '#DC2626' : '#059669'}
                />
                <Text style={[styles.messageText, message.type === 'error' ? styles.errorText : styles.successText]}>
                  {message.text}
                </Text>
              </View>
            ) : null}

            {/* Primary CTA */}
            <TouchableOpacity onPress={handleVerifyOTP} activeOpacity={0.85} disabled={isVerifying}>
              <LinearGradient
                colors={['#8B5CF6', '#6D28D9']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.verifyButton, isVerifying && { opacity: 0.7 }]}
              >
                <Text style={styles.verifyText}>
                  {isVerifying ? 'Verifying...' : 'Verify & Continue'}
                </Text>
                {!isVerifying && (
                  <MaterialIcons name="verified-user" size={18} color="#FFFFFF" style={{ marginLeft: 8 }} />
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Keypad */}
            <View style={styles.keypadCard}>
              <View style={styles.keypad}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'backspace'].map((key, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.key, key === '' && { backgroundColor: 'transparent', borderWidth: 0 }]}
                    activeOpacity={key === '' ? 1 : 0.7}
                    disabled={key === ''}
                    onPress={() => handleKeyPress(key)}
                  >
                    {key === 'backspace' ? (
                      <MaterialIcons name="backspace" size={20} color="#18181B" />
                    ) : (
                      <Text style={styles.keyText}>{key}</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    padding: 20,
    paddingBottom: 28,
  },
  shell: {
    width: '100%',
    maxWidth: 420,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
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
  smsPill: {
    backgroundColor: '#F3ECE6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  smsPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#52525B',
  },
  devOtpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F0FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    borderRadius: 14,
    marginBottom: 18,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  devOtpText: {
    fontSize: 13,
    color: '#3B0764',
    marginLeft: 8,
  },
  devOtpCode: {
    fontWeight: '800',
    fontSize: 15,
    color: '#6D28D9',
    letterSpacing: 1,
  },
  titleContainer: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#18181B',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#71717A',
    lineHeight: 20,
  },
  otpInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  otpInput: {
    width: 48,
    height: 56,
    borderWidth: 1.5,
    borderColor: '#E7DFD8',
    borderRadius: 14,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    color: '#18181B',
    backgroundColor: '#FFFFFF',
  },
  otpInputFilled: {
    borderColor: '#7C3AED',
    backgroundColor: '#FAF7FF',
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  resendText: {
    fontSize: 13,
    color: '#71717A',
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resendButton: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6D28D9',
    marginLeft: 4,
  },
  timerActive: {
    color: '#7C3AED',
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
  verifyButton: {
    height: 54,
    borderRadius: 27,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 5,
  },
  verifyText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  keypadCard: {
    backgroundColor: '#F6F0EB',
    borderRadius: 22,
    padding: 12,
    borderWidth: 1,
    borderColor: '#EAE1D9',
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  key: {
    width: '31.5%',
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECE4DD',
  },
  keyText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#18181B',
  },
});

export default OtpVerificationScreen;
