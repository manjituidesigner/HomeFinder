import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  Platform,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons, Feather, Ionicons } from '@expo/vector-icons';

const SearchScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const handleScroll = (event) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    if (scrollY > 180 && !isScrolled) {
      setIsScrolled(true);
    } else if (scrollY <= 180 && isScrolled) {
      setIsScrolled(false);
    }
  };

  return (
    <LinearGradient
      colors={['#FDFBF9', '#F6F1FF', '#F3ECFF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradientBg}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Top App Bar */}
        <View style={[styles.topBar, isScrolled && styles.topBarScrolled]}>
          <TouchableOpacity style={styles.circleIconBtn} onPress={() => navigation.toggleDrawer()}>
            <Feather name="menu" size={20} color="#18181B" />
          </TouchableOpacity>

          {isScrolled ? (
            <View style={styles.topSearchBar}>
              <Feather name="search" size={16} color="#7C3AED" style={styles.searchIconSmall} />
              <TextInput
                style={styles.searchInputSmall}
                placeholder='Search "Sector 17", "2 BHK"...'
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#888"
              />
            </View>
          ) : (
            <TouchableOpacity style={styles.locationPill} activeOpacity={0.8}>
              <MaterialIcons name="location-on" size={16} color="#7C3AED" />
              <Text style={styles.locationText}>Chandigarh</Text>
              <MaterialIcons name="keyboard-arrow-down" size={16} color="#52525B" />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.circleIconBtn}
            onPress={() => navigation.navigate('TenantNotifications')}
          >
            <Feather name="bell" size={19} color="#18181B" />
            <View style={styles.notifDot} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {/* Hero Section */}
          <View style={styles.heroWrapper}>
            <View style={styles.heroCard}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1000',
                }}
                style={styles.heroImage}
              />
              <LinearGradient
                colors={['rgba(0,0,0,0.1)', 'rgba(15,23,42,0.75)']}
                style={styles.heroGradientOverlay}
              >
                <View style={styles.heroTopBadge}>
                  <Text style={styles.heroTopBadgeText}>50% Open Space • Verified</Text>
                </View>
                <Text style={styles.heroTitle}>Find a home, room, or 1-day stay</Text>
              </LinearGradient>
            </View>

            {/* Floating Search Bar */}
            <View style={[styles.searchContainer, isScrolled && { opacity: 0 }]}>
              <View style={styles.searchBox}>
                <Feather name="search" size={18} color="#7C3AED" style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder='Search "Sector 17", "2 BHK", or "1-Day"'
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholderTextColor="#71717A"
                />
                <TouchableOpacity style={styles.filterIconBtn}>
                  <Feather name="sliders" size={16} color="#52525B" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Get started with */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Get started with</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardsScroll}>
              {[
                { label: 'Rent', icon: 'home-outline', color: '#7C3AED', bg: '#F3EEFF' },
                { label: 'Buy', icon: 'business-outline', color: '#D97706', bg: '#FEF3C7' },
                { label: '1-Day Stay', icon: 'bed-outline', color: '#0D9488', bg: '#CCFBF1' },
                { label: 'Plots', icon: 'map-outline', color: '#6D28D9', bg: '#EDE9FE' },
              ].map((item) => (
                <TouchableOpacity key={item.label} style={styles.actionCard} activeOpacity={0.8}>
                  <View style={[styles.iconCircle, { backgroundColor: item.bg }]}>
                    <Ionicons name={item.icon} size={22} color={item.color} />
                  </View>
                  <Text style={styles.actionText}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Popular tools */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Popular tools</Text>
              <TouchableOpacity>
                <Text style={styles.viewAllText}>View all</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.toolsScroll}>
              <TouchableOpacity style={styles.toolCard} activeOpacity={0.8}>
                <View style={[styles.toolIconBox, { backgroundColor: '#F3EEFF' }]}>
                  <MaterialIcons name="auto-awesome" size={22} color="#7C3AED" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.toolTitle}>Smart Search</Text>
                  <Text style={styles.toolDesc}>Match rules & budget</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.toolCard}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('TenantBid')}
              >
                <View style={[styles.toolIconBox, { backgroundColor: '#FEF3C7' }]}>
                  <MaterialIcons name="gavel" size={22} color="#D97706" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.toolTitle}>Live Rent Bids</Text>
                  <Text style={styles.toolDesc}>3 active offers</Text>
                </View>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Newly listed rentals */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={styles.tinyOverline}>Zero Brokerage</Text>
                <Text style={styles.sectionTitle}>Newly listed rentals</Text>
              </View>
              <Text style={styles.demandBadge}>▲ 8.7% demand</Text>
            </View>

            <View style={styles.rentalCard}>
              <View style={styles.rentalImageWrap}>
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=900',
                  }}
                  style={styles.rentalImage}
                />
                <View style={styles.verifiedPill}>
                  <MaterialIcons name="verified" size={12} color="#10B981" />
                  <Text style={styles.verifiedPillText}>Verified Owner</Text>
                </View>
                <TouchableOpacity style={styles.heartCircle}>
                  <Feather name="heart" size={16} color="#18181B" />
                </TouchableOpacity>
              </View>

              <View style={styles.rentalBody}>
                <View style={styles.rentalTitleRow}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.rentalTitle}>Oakridge 2 BHK Furnished</Text>
                    <Text style={styles.rentalLoc}>Sector 35-C, Chandigarh • 1,180 sqft</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.rentalPrice}>₹22,500/mo</Text>
                    <Text style={styles.rentalRating}>★ 4.9 Owner</Text>
                  </View>
                </View>

                <View style={styles.rentalBtnRow}>
                  <TouchableOpacity
                    style={{ flex: 1.3, marginRight: 10 }}
                    activeOpacity={0.85}
                    onPress={() => navigation.navigate('TenantBid')}
                  >
                    <LinearGradient
                      colors={['#8B5CF6', '#6D28D9']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.placeBidBtn}
                    >
                      <Text style={styles.placeBidText}>Place Bid</Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.viewPolicyBtn} activeOpacity={0.8}>
                    <Text style={styles.viewPolicyText}>View Policy</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          {/* Handpicked residential projects */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Handpicked residential projects</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardsScroll}>
              <View style={styles.handpickedCard}>
                <Image
                  source={{
                    uri: 'https://images.unsplash.com/photo-1605276374104-162f148bc78a?auto=format&fit=crop&q=80&w=700',
                  }}
                  style={styles.handpickedImage}
                />
                <View style={styles.featuredReraBadge}>
                  <Text style={styles.featuredReraText}>Featured • RERA</Text>
                </View>
                <View style={styles.handpickedFooter}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.handpickedTitle}>Courtyard Residences</Text>
                    <Text style={styles.handpickedSub}>Aerocity, Mohali • 3 & 4 BHK</Text>
                  </View>
                  <Text style={styles.handpickedPrice}>₹68L – ₹1.1Cr</Text>
                </View>
              </View>
            </ScrollView>
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('TenantDashboard')}>
            <MaterialIcons name="home" size={22} color="#6D28D9" />
            <Text style={[styles.navText, { color: '#6D28D9', fontWeight: '700' }]}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <Feather name="search" size={21} color="#71717A" />
            <Text style={styles.navText}>Search</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItemCentral} activeOpacity={0.85}>
            <LinearGradient colors={['#8B5CF6', '#6D28D9']} style={styles.navAddBtn}>
              <Feather name="plus" size={20} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.navText}>List</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('TenantFavorite')}>
            <Feather name="heart" size={21} color="#71717A" />
            <Text style={styles.navText}>Saved</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem} onPress={() => navigation.toggleDrawer()}>
            <Feather name="menu" size={21} color="#71717A" />
            <Text style={styles.navText}>Menu</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBg: { flex: 1 },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  topBarScrolled: {
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderBottomWidth: 1,
    borderBottomColor: '#EFE9E4',
  },
  circleIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7DFD8',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notifDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#7C3AED',
    position: 'absolute',
    top: 9,
    right: 10,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7DFD8',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  locationText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#18181B',
    marginHorizontal: 4,
  },
  topSearchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7DFD8',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 10,
  },
  searchIconSmall: { marginRight: 8 },
  searchInputSmall: { flex: 1, fontSize: 13, color: '#18181B', padding: 0 },
  scrollContainer: { flex: 1 },
  heroWrapper: {
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  heroCard: {
    height: 190,
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  heroGradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    padding: 16,
    justifyContent: 'space-between',
  },
  heroTopBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(6, 78, 59, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  heroTopBadgeText: {
    color: '#ECFDF5',
    fontSize: 11,
    fontWeight: '700',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 16,
  },
  searchContainer: {
    marginTop: -24,
    paddingHorizontal: 10,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: '#EFE9E4',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 5,
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 14, color: '#18181B', padding: 0 },
  filterIconBtn: { padding: 4 },
  sectionContainer: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tinyOverline: {
    fontSize: 11,
    fontWeight: '600',
    color: '#71717A',
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#18181B',
    marginBottom: 12,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#7C3AED',
    marginBottom: 12,
  },
  demandBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
  },
  cardsScroll: {
    gap: 10,
    paddingRight: 16,
  },
  actionCard: {
    width: 82,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EFE9E4',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#18181B',
  },
  toolsScroll: {
    gap: 12,
    paddingRight: 16,
  },
  toolCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    width: 210,
    borderWidth: 1,
    borderColor: '#EFE9E4',
  },
  toolIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  toolTitle: { fontSize: 14, fontWeight: '700', color: '#18181B' },
  toolDesc: { fontSize: 11, color: '#71717A', marginTop: 2 },
  rentalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EFE9E4',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  rentalImageWrap: { height: 170, position: 'relative' },
  rentalImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  verifiedPill: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  verifiedPillText: { fontSize: 11, fontWeight: '700', color: '#18181B', marginLeft: 4 },
  heartCircle: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rentalBody: { padding: 14 },
  rentalTitleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  rentalTitle: { fontSize: 16, fontWeight: '800', color: '#18181B' },
  rentalLoc: { fontSize: 12, color: '#71717A', marginTop: 3 },
  rentalPrice: { fontSize: 16, fontWeight: '800', color: '#6D28D9' },
  rentalRating: { fontSize: 11, color: '#52525B', marginTop: 3, fontWeight: '600' },
  rentalBtnRow: { flexDirection: 'row', alignItems: 'center' },
  placeBidBtn: {
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeBidText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  viewPolicyBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E7DFD8',
    backgroundColor: '#FAF7F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewPolicyText: { color: '#18181B', fontSize: 13, fontWeight: '700' },
  handpickedCard: {
    width: 290,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EFE9E4',
  },
  handpickedImage: { width: '100%', height: 150, resizeMode: 'cover' },
  featuredReraBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#B45309',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  featuredReraText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  handpickedFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  handpickedTitle: { fontSize: 15, fontWeight: '800', color: '#18181B' },
  handpickedSub: { fontSize: 12, color: '#71717A', marginTop: 2 },
  handpickedPrice: { fontSize: 14, fontWeight: '800', color: '#6D28D9' },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 68,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#EFE9E4',
  },
  navItem: { alignItems: 'center', justifyContent: 'center' },
  navItemCentral: { alignItems: 'center', justifyContent: 'center', marginTop: -12 },
  navAddBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  navText: { fontSize: 10, color: '#71717A', marginTop: 3, fontWeight: '600' },
});

export default SearchScreen;
