import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { setAuthSession } from '../../services/authStorage';

const SuccessScreen = ({ navigation, route }) => {
  const { user, token } = route.params || {};

  const handleGetStarted = async () => {
    if (token) {
      await setAuthSession(token, user);
    } else {
      navigation.navigate('Login');
    }
  };

  const roleLabel = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : 'Member';

  return (
    <LinearGradient
      colors={['#FDFBF9', '#F5F0FF', '#EFE8FF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.card}>
          <LinearGradient colors={['#8B5CF6', '#6D28D9']} style={styles.iconCircle}>
            <MaterialIcons name="check" size={44} color="#FFFFFF" />
          </LinearGradient>

          <Text style={styles.title}>
            {user?.name ? `Welcome, ${user.name}!` : 'Welcome to Rently!'}
          </Text>

          <View style={styles.roleBadge}>
            <MaterialIcons name="verified" size={14} color="#6D28D9" />
            <Text style={styles.roleBadgeText}>{roleLabel} Account Verified</Text>
          </View>

          <Text style={styles.text}>
            Thank you for joining Rently. Your account is verified and ready to get started.
          </Text>

          <TouchableOpacity onPress={handleGetStarted} activeOpacity={0.85} style={{ width: '100%' }}>
            <LinearGradient
              colors={['#8B5CF6', '#6D28D9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.getStartedButton}
            >
              <Text style={styles.getStartedText}>Get Started</Text>
              <MaterialIcons name="arrow-forward" size={20} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EFE9E4',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 28,
    elevation: 6,
  },
  iconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#18181B',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F0FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 18,
  },
  roleBadgeText: {
    color: '#6D28D9',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  text: {
    fontSize: 14,
    color: '#71717A',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 28,
  },
  getStartedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    borderRadius: 27,
    paddingHorizontal: 28,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 5,
  },
  getStartedText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginRight: 8,
  },
});

export default SuccessScreen;
