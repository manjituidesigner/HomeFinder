import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  ScrollView,
  Modal,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { getProperties, updateProperty } from '../../services/propertyService';
import { useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const StatusDropdown = ({ property, onStatusChange }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [showCustomDate, setShowCustomDate] = useState(false);
  const [customDate, setCustomDate] = useState('');

  const currentStatus = property.status || 'Open';

  const getStatusColor = () => {
    if (currentStatus === 'Open') return { bg: '#059669', text: '#FFFFFF', dot: '#A7F3D0' };
    if (currentStatus === 'Booked') return { bg: '#DC2626', text: '#FFFFFF', dot: '#FECACA' };
    return { bg: '#6D28D9', text: '#FFFFFF', dot: '#DDD6FE' };
  };

  const colors = getStatusColor();

  const handleSelect = (option) => {
    if (option === 'Custom Date') {
      setShowCustomDate(true);
    } else {
      setModalVisible(false);
      setShowCustomDate(false);
      onStatusChange(property.id, option);
    }
  };

  const handleCustomSubmit = () => {
    if (customDate.trim()) {
      setModalVisible(false);
      setShowCustomDate(false);
      onStatusChange(property.id, customDate.trim());
    }
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.statusPill, { backgroundColor: colors.bg }]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.85}
      >
        <View style={[styles.statusDot, { backgroundColor: colors.dot }]} />
        <Text style={[styles.statusText, { color: colors.text }]}>{currentStatus}</Text>
        <MaterialIcons name="keyboard-arrow-down" size={14} color={colors.text} style={{ marginLeft: 2 }} />
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            setModalVisible(false);
            setShowCustomDate(false);
          }}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            {!showCustomDate ? (
              <>
                <Text style={styles.modalTitle}>Update Property Status</Text>
                {['Open', 'Booked', 'Custom Date'].map((opt) => (
                  <TouchableOpacity key={opt} style={styles.modalOption} onPress={() => handleSelect(opt)}>
                    <Text style={styles.modalOptionText}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </>
            ) : (
              <>
                <Text style={styles.modalTitle}>Enter Availability Date</Text>
                <TextInput
                  style={styles.dateInput}
                  placeholder="e.g. 10th Oct 2024"
                  placeholderTextColor="#9ca3af"
                  value={customDate}
                  onChangeText={setCustomDate}
                  autoFocus
                />
                <TouchableOpacity onPress={handleCustomSubmit} activeOpacity={0.85}>
                  <LinearGradient colors={['#8B5CF6', '#6D28D9']} style={styles.saveDateBtn}>
                    <Text style={styles.saveDateBtnText}>Save Status</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const PropertyCard = ({ item, navigation, onStatusChange }) => {
  const parseImages = (imgs) => {
    if (!imgs) return ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800'];
    if (Array.isArray(imgs)) {
      return imgs.length > 0
        ? imgs
        : ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800'];
    }
    if (typeof imgs === 'string') {
      try {
        const parsed = JSON.parse(imgs);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800'];
  };
  const images = parseImages(item.images);

  const formatDate = (dateString) => {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  return (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.imageScroll}>
          {images.map((img, idx) => (
            <Image key={idx} source={{ uri: img }} style={styles.cardImage} />
          ))}
        </ScrollView>
        <View style={styles.imageTopOverlay}>
          <StatusDropdown property={item} onStatusChange={onStatusChange} />
          {item.config ? (
            <View style={styles.configBadge}>
              <Text style={styles.configBadgeText}>{item.config}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.titlePriceRow}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.name || 'Unnamed Property'}
            </Text>
            <Text style={styles.cardSubtitle} numberOfLines={1}>
              {item.address || item.location || item.type || 'N/A'}
              {item.carpetArea ? ` • ${item.carpetArea} sqft` : ''}
            </Text>
          </View>
          <Text style={styles.priceText}>
            ₹{item.rentAmount ? Number(item.rentAmount).toLocaleString('en-IN') : '0'}
            <Text style={styles.perMoText}>/mo</Text>
          </Text>
        </View>

        <View style={styles.footerBottomRow}>
          <Text style={styles.updatedText}>Posted {formatDate(item.updatedAt)}</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('PropertyDetails', { property: item })}
            activeOpacity={0.7}
          >
            <Text style={styles.viewDetailsText}>Manage →</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const PropertyListScreen = ({ navigation }) => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchProperties = async () => {
    try {
      const data = await getProperties();
      const sorted = (data || []).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      setProperties(sorted);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchProperties();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchProperties();
  };

  const handleStatusChange = async (id, newStatus) => {
    setProperties((prev) => prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p)));
    try {
      await updateProperty(id, { status: newStatus });
    } catch (err) {
      console.error('Failed to update status', err);
      fetchProperties();
    }
  };

  const openCount = properties.filter((p) => (p.status || 'Open') === 'Open').length;
  const bookedCount = properties.filter((p) => p.status === 'Booked').length;
  const customCount = properties.filter((p) => p.status && p.status !== 'Open' && p.status !== 'Booked').length;

  const filteredProperties = properties.filter((p) => {
    const st = p.status || 'Open';
    if (statusFilter === 'All') return true;
    if (statusFilter === 'Open') return st === 'Open';
    if (statusFilter === 'Booked') return st === 'Booked';
    return st !== 'Open' && st !== 'Booked';
  });

  const filters = [
    { key: 'All', label: `All (${properties.length})` },
    { key: 'Open', label: `Open (${openCount})` },
    { key: 'Booked', label: `Booked (${bookedCount})` },
    { key: 'Custom Date', label: `Custom (${customCount})` },
  ];

  return (
    <LinearGradient
      colors={['#FDFBF9', '#F5F0FF', '#EFE8FF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradientBg}
    >
      <SafeAreaView style={styles.container}>
        {/* Filter Row + Add Button */}
        <View style={styles.topControls}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {filters.map((f) => {
              const active = statusFilter === f.key;
              return (
                <TouchableOpacity
                  key={f.key}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  onPress={() => setStatusFilter(f.key)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <TouchableOpacity onPress={() => navigation.navigate('AddProperty')} activeOpacity={0.85}>
            <LinearGradient colors={['#8B5CF6', '#6D28D9']} style={styles.newBtn}>
              <MaterialIcons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.newBtnText}>New</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#7C3AED" />
          </View>
        ) : (
          <FlatList
            data={filteredProperties}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <MaterialIcons name="apartment" size={44} color="#A78BFA" />
                <Text style={styles.emptyText}>No properties found. Tap + New to add one!</Text>
              </View>
            }
            renderItem={({ item }) => (
              <PropertyCard item={item} navigation={navigation} onStatusChange={handleStatusChange} />
            )}
          />
        )}

        <TouchableOpacity
          style={styles.fabWrapper}
          onPress={() => navigation.navigate('AddProperty')}
          activeOpacity={0.85}
        >
          <LinearGradient colors={['#8B5CF6', '#6D28D9']} style={styles.fab}>
            <MaterialIcons name="add" size={28} color="#FFF" />
          </LinearGradient>
        </TouchableOpacity>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientBg: { flex: 1 },
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  filterRow: {
    gap: 8,
    paddingRight: 10,
  },
  filterChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7DFD8',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
  },
  filterChipActive: {
    borderColor: '#7C3AED',
    backgroundColor: '#F5F0FF',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#52525B',
  },
  filterChipTextActive: {
    color: '#6D28D9',
    fontWeight: '700',
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    marginLeft: 6,
  },
  newBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 3,
  },
  listContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 100 },
  fabWrapper: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#EFE9E4',
    overflow: 'hidden',
    shadowColor: '#6D28D9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  imageContainer: { position: 'relative', height: 180, width: '100%' },
  imageScroll: { width: '100%', height: '100%' },
  cardImage: { width: width - 34, height: 180, resizeMode: 'cover' },
  imageTopOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  configBadge: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  configBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#18181B',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  statusText: { fontSize: 11, fontWeight: '700' },
  cardBody: { padding: 14 },
  titlePriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#18181B' },
  cardSubtitle: { fontSize: 12, color: '#71717A', marginTop: 3 },
  priceText: { fontSize: 16, fontWeight: '800', color: '#6D28D9' },
  perMoText: { fontSize: 11, fontWeight: '600', color: '#71717A' },
  footerBottomRow: {
    borderTopWidth: 1,
    borderTopColor: '#F4EFEA',
    marginTop: 12,
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  updatedText: { fontSize: 11, color: '#71717A' },
  viewDetailsText: { fontSize: 13, fontWeight: '700', color: '#6D28D9' },
  emptyContainer: { alignItems: 'center', marginTop: 60, gap: 10 },
  emptyText: { color: '#71717A', fontSize: 14, fontWeight: '500' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: {
    width: '82%',
    maxWidth: 360,
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    elevation: 5,
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#18181B', marginBottom: 14, textAlign: 'center' },
  modalOption: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F4EFEA' },
  modalOptionText: { fontSize: 15, color: '#27272A', textAlign: 'center', fontWeight: '600' },
  dateInput: {
    borderWidth: 1,
    borderColor: '#E7DFD8',
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: '#18181B',
    backgroundColor: '#FAF7F5',
    marginBottom: 16,
  },
  saveDateBtn: { paddingVertical: 12, borderRadius: 20, alignItems: 'center' },
  saveDateBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
});

export default PropertyListScreen;
