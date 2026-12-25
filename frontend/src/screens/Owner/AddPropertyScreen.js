import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Platform, Image, Modal, TouchableWithoutFeedback, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { createPropertyWithImages, updateProperty } from '../../services/propertyService';

const CustomDropdown = ({ label, value, options, onSelect, noMargin }) => {
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <View style={noMargin ? { flex: 1 } : styles.inputGroup}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TouchableOpacity style={styles.dropdownButton} onPress={() => setModalVisible(true)}>
        <Text style={[styles.dropdownText, !value && { color: '#94A3B8' }]} numberOfLines={1}>
          {value || 'Select'}
        </Text>
        <MaterialIcons name="keyboard-arrow-down" size={20} color="#64748B" />
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select {label}</Text>
              {options.map((opt, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.modalOption}
                  onPress={() => {
                    onSelect(opt);
                    setModalVisible(false);
                  }}
                >
                  <Text style={[styles.modalOptionText, value === opt && { color: '#2596be', fontWeight: 'bold' }]}>
                    {opt}
                  </Text>
                  {value === opt && <MaterialIcons name="check" size={20} color="#2596be" />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const AddPropertyScreen = ({ navigation, route }) => {
  const editProperty = route?.params?.editProperty;
  const isEditMode = !!editProperty;

  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4; // Extend to 9 later
  const [isPublishing, setIsPublishing] = useState(false);

  const [formData, setFormData] = useState({
    name: '', description: '', carpetArea: '', images: [], type: 'Independent House', rooms: '', config: '1 BHK', floor: '', listingType: 'For Rent', furnishing: 'Furnished',
    rentAmount: '', securityDeposit: '', maintenanceCharges: '', customCharges: [],
    amenities: [], drinks: 'Not Allowed', smoking: 'Not Allowed', lateNight: 'Not Allowed', visitors: 'Allowed', noticeTime: '', parking: 'No Parking', parkingCount: '', parkingLocation: '', tenantType: 'Working Boys',
  });

  useEffect(() => {
    if (isEditMode && editProperty) {
      setFormData(prev => ({
        ...prev,
        ...editProperty,
        images: editProperty.images || [],
        amenities: editProperty.amenities || [],
        customCharges: editProperty.customCharges || [],
        rentAmount: editProperty.rentAmount ? editProperty.rentAmount.toString() : '',
        securityDeposit: editProperty.securityDeposit ? editProperty.securityDeposit.toString() : '',
        rooms: editProperty.rooms ? editProperty.rooms.toString() : '',
        noticeTime: editProperty.noticeTime ? editProperty.noticeTime.toString() : '',
        parkingCount: editProperty.parkingCount ? editProperty.parkingCount.toString() : '',
        description: editProperty.description || '',
        carpetArea: editProperty.carpetArea ? editProperty.carpetArea.toString() : '',
      }));
    }
  }, [editProperty, isEditMode]);

  const updateForm = (key, value) => setFormData(prev => ({ ...prev, [key]: value }));

  const [showCustomAmenity, setShowCustomAmenity] = useState(false);
  const [customAmenity, setCustomAmenity] = useState('');

  const addCustomAmenity = () => {
    if (customAmenity.trim()) {
      if (!formData.amenities.includes(customAmenity.trim())) {
        toggleAmenity(customAmenity.trim());
      }
    }
    setCustomAmenity('');
    setShowCustomAmenity(false);
  };

  const addCustomCharge = () => {
    setFormData(prev => ({
      ...prev,
      customCharges: [...prev.customCharges, { name: '', amount: '', type: 'Monthly' }]
    }));
  };

  const updateCustomCharge = (index, key, value) => {
    const updated = [...formData.customCharges];
    updated[index][key] = value;
    setFormData(prev => ({ ...prev, customCharges: updated }));
  };

  const removeCustomCharge = (index) => {
    setFormData(prev => ({
      ...prev,
      customCharges: prev.customCharges.filter((_, i) => i !== index)
    }));
  };

  const toggleAmenity = (item) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(item) ? prev.amenities.filter(a => a !== item) : [...prev.amenities, item]
    }));
  };

  const pickImage = async () => {
    if (formData.images.length >= 6) {
      alert('You can upload a maximum of 6 images.');
      return;
    }
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return alert('Sorry, we need camera roll permissions!');
    let result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, quality: 0.8 });
    if (!result.canceled) setFormData(prev => ({ ...prev, images: [...prev.images, result.assets[0].uri] }));
  };

  const removeImage = (indexToRemove) => setFormData(prev => ({ ...prev, images: prev.images.filter((_, idx) => idx !== indexToRemove) }));
  const handleNext = () => { if (currentStep < totalSteps) setCurrentStep(prev => prev + 1); };
  const handleBack = () => { if (currentStep > 1) setCurrentStep(prev => prev - 1); };
  
  const handlePublish = async () => { 
    try {
      setIsPublishing(true);
      if (isEditMode) {
        await updateProperty(editProperty.id, formData);
        alert('Property Updated Successfully!');
        navigation.goBack(); 
      } else {
        await createPropertyWithImages(formData);
        alert('Property Published Successfully!'); 
        navigation.goBack(); 
      }
    } catch (err) {
      console.error(err);
      alert(`Failed to ${isEditMode ? 'update' : 'publish'} property: ` + (err.message || err.toString()));
    } finally {
      setIsPublishing(false);
    }
  };
  
  const handleSaveDraft = () => { alert('Saved as Draft!'); navigation.goBack(); };

  const progressPercentage = currentStep === 1 ? 25 : (currentStep / totalSteps) * 100;

  const renderOptionGroup = (label, key, options) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.chipRow}>
        {options.map(opt => (
          <TouchableOpacity key={opt} style={[styles.chip, formData[key] === opt && styles.chipActive]} onPress={() => updateForm(key, opt)}>
            <Text style={[styles.chipText, formData[key] === opt && styles.chipTextActive]}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <LinearGradient
      colors={['#FDFBF9', '#F5F0FF', '#EFE8FF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={20} color="#18181B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{isEditMode ? 'Edit Property' : 'Add New Property'}</Text>
          <View style={styles.stepBadge}>
            <Text style={styles.stepBadgeText}>Step {currentStep}/{totalSteps}</Text>
          </View>
        </View>

        <View style={styles.stepTabsRow}>
          {[
            { id: 1, label: '1. Basic' },
            { id: 2, label: '2. Rent' },
            { id: 3, label: '3. Amenities' },
            { id: 4, label: '4. Rules' },
          ].map((tab) => {
            const active = currentStep === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.stepTabPill, active && styles.stepTabPillActive]}
                onPress={() => setCurrentStep(tab.id)}
                activeOpacity={0.8}
              >
                <Text style={[styles.stepTabText, active && styles.stepTabTextActive]}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {currentStep === 1 && (
          <View style={styles.stepContent}>
            <View style={styles.stepHeader}>
              <View style={styles.stepVerticalLine} />
              <Text style={styles.stepTitle}>Basic Details</Text>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Property Name</Text>
              <TextInput style={styles.input} placeholder="e.g. Modern Apartment" placeholderTextColor="#94A3B8" value={formData.name} onChangeText={v => updateForm('name', v)} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>About Property (Description)</Text>
              <TextInput style={[styles.input, { height: 80, textAlignVertical: 'top' }]} placeholder="Describe your property..." placeholderTextColor="#94A3B8" multiline value={formData.description} onChangeText={v => updateForm('description', v)} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Upload Images (max 6)</Text>
              <View style={styles.imageGrid}>
                {formData.images.length < 6 && (
                  <TouchableOpacity style={styles.imageUploadBtn} onPress={pickImage}>
                    <MaterialIcons name="add-a-photo" size={28} color="#2596be" />
                    <Text style={styles.imageUploadText}>Add</Text>
                  </TouchableOpacity>
                )}
                {formData.images.map((uri, idx) => (
                  <View key={idx} style={styles.imagePreviewBox}>
                    <Image source={{ uri }} style={styles.imagePreview} />
                    <TouchableOpacity style={styles.removeImageBtn} onPress={() => removeImage(idx)}>
                      <MaterialIcons name="close" size={14} color="#FFF" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>

            <CustomDropdown label="Property Type" value={formData.type} options={['Independent House', 'Flat / Apartment', 'Villa']} onSelect={v => updateForm('type', v)} />
            
            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>No. of Rooms</Text>
                <TextInput style={styles.input} placeholder="e.g. 3" placeholderTextColor="#94A3B8" keyboardType="numeric" value={formData.rooms} onChangeText={v => updateForm('rooms', v)} />
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <CustomDropdown label="Configuration" value={formData.config} options={['1 BHK', '2 BHK', '3 BHK']} onSelect={v => updateForm('config', v)} />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Floor</Text>
                <TextInput style={styles.input} placeholder="e.g. Ground Floor, 5th" placeholderTextColor="#94A3B8" value={formData.floor} onChangeText={v => updateForm('floor', v)} />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>Carpet Area (sqft)</Text>
                <TextInput style={styles.input} placeholder="e.g. 1250" placeholderTextColor="#94A3B8" keyboardType="numeric" value={formData.carpetArea} onChangeText={v => updateForm('carpetArea', v)} />
              </View>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <CustomDropdown label="Listing Type" value={formData.listingType} options={['For Rent', 'For Sale']} onSelect={v => updateForm('listingType', v)} />
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <CustomDropdown label="Furnishing" value={formData.furnishing} options={['Furnished', 'Semi', 'Unfurnished']} onSelect={v => updateForm('furnishing', v)} />
              </View>
            </View>
          </View>
        )}

        {currentStep === 2 && (
          <View style={styles.stepContent}>
            <View style={styles.stepHeader}>
              <View style={styles.stepVerticalLine} />
              <Text style={styles.stepTitle}>Rent & Charges</Text>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Rent Amount</Text>
              <TextInput style={styles.input} placeholder="$ 25,000" placeholderTextColor="#94A3B8" keyboardType="numeric" value={formData.rentAmount} onChangeText={v => updateForm('rentAmount', v)} />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Security Deposit</Text>
              <TextInput style={styles.input} placeholder="$ 50,000" placeholderTextColor="#94A3B8" keyboardType="numeric" value={formData.securityDeposit} onChangeText={v => updateForm('securityDeposit', v)} />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Maintenance Charges</Text>
              <TextInput style={styles.input} placeholder="$ 2,000 / month" placeholderTextColor="#94A3B8" value={formData.maintenanceCharges} onChangeText={v => updateForm('maintenanceCharges', v)} />
            </View>
            
            <View style={styles.inputGroup}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text style={[styles.label, { marginBottom: 0 }]}>Other Charges (optional)</Text>
              </View>
              
              {formData.customCharges.map((charge, index) => (
                <View key={index} style={styles.customChargeCard}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                    <TextInput 
                      style={[styles.input, { flex: 1, marginRight: 8, backgroundColor: '#FFFFFF' }]} 
                      placeholder="e.g. AC Rent" 
                      placeholderTextColor="#94A3B8"
                      value={charge.name}
                      onChangeText={v => updateCustomCharge(index, 'name', v)}
                    />
                    <TouchableOpacity onPress={() => removeCustomCharge(index)} style={styles.removeChargeBtn}>
                      <MaterialIcons name="remove-circle-outline" size={24} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TextInput 
                      style={[styles.input, { flex: 1, marginRight: 8, backgroundColor: '#FFFFFF' }]} 
                      placeholder="Rs 500" 
                      keyboardType="numeric"
                      placeholderTextColor="#94A3B8"
                      value={charge.amount}
                      onChangeText={v => updateCustomCharge(index, 'amount', v)}
                    />
                    <CustomDropdown 
                      label="" 
                      value={charge.type} 
                      options={['Monthly', 'One-time']} 
                      onSelect={v => updateCustomCharge(index, 'type', v)} 
                      noMargin={true}
                    />
                  </View>
                </View>
              ))}

              <TouchableOpacity style={styles.addChargeBtn} onPress={addCustomCharge}>
                <MaterialIcons name="add" size={18} color="#2596be" />
                <Text style={styles.addChargeText}>Add Other Charge</Text>
              </TouchableOpacity>
            </View>

          </View>
        )}

        {currentStep === 3 && (
          <View style={styles.stepContent}>
            <View style={styles.stepHeader}>
              <View style={styles.stepVerticalLine} />
              <Text style={styles.stepTitle}>Amenities Provided</Text>
            </View>
            <View style={styles.chipRow}>
              {['Fan', 'Cooler', 'AC', 'Refrigerator', 'Gas', 'WiFi', 'Kitchen', 'Washing Machine', 'TV', 'Bed', 'Wardrobe'].map(item => (
                <TouchableOpacity key={item} style={[styles.chip, formData.amenities.includes(item) && styles.chipActive]} onPress={() => toggleAmenity(item)}>
                  <Text style={[styles.chipText, formData.amenities.includes(item) && styles.chipTextActive]}>{item}</Text>
                </TouchableOpacity>
              ))}
              
              {formData.amenities.filter(a => !['Fan', 'Cooler', 'AC', 'Refrigerator', 'Gas', 'WiFi', 'Kitchen', 'Washing Machine', 'TV', 'Bed', 'Wardrobe'].includes(a)).map(item => (
                <TouchableOpacity key={item} style={[styles.chip, styles.chipActive]} onPress={() => toggleAmenity(item)}>
                  <Text style={[styles.chipText, styles.chipTextActive]}>{item}</Text>
                </TouchableOpacity>
              ))}

              {showCustomAmenity ? (
                <View style={styles.customAmenityInputRow}>
                  <TextInput 
                    style={[styles.input, { height: 36, paddingHorizontal: 10, flex: 1 }]} 
                    placeholder="Type Amenity Name..." 
                    value={customAmenity} 
                    onChangeText={setCustomAmenity} 
                    autoFocus
                  />
                  <TouchableOpacity style={styles.addCustomAmenityBtn} onPress={addCustomAmenity}>
                    <MaterialIcons name="check" size={20} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity style={[styles.chip, { borderStyle: 'dashed', backgroundColor: 'transparent' }]} onPress={() => setShowCustomAmenity(true)}>
                  <Text style={styles.chipText}>+ Custom</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {currentStep === 4 && (
          <View style={styles.stepContent}>
            <View style={styles.stepHeader}>
              <View style={styles.stepVerticalLine} />
              <Text style={styles.stepTitle}>Tenant Rules & Preferences</Text>
            </View>
            {renderOptionGroup('Drinks', 'drinks', ['Not Allowed', 'Allowed', 'Conditions'])}
            {renderOptionGroup('Smoking', 'smoking', ['Not Allowed', 'Allowed', 'Conditions'])}
            {renderOptionGroup('Late night coming', 'lateNight', ['Not Allowed', 'Allowed', 'Conditions'])}
            {renderOptionGroup('Relatives/Friends Allowed', 'visitors', ['Allowed', 'Not Allowed'])}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Notice time to leave home (days)</Text>
              <TextInput style={styles.input} placeholder="e.g. 30" keyboardType="numeric" value={formData.noticeTime} onChangeText={v => updateForm('noticeTime', v)} />
            </View>
            {renderOptionGroup('Parking Rules', 'parking', ['No Parking', 'Bike Only', 'Car Only', 'Bike & Car'])}
            
            {formData.parking !== 'No Parking' && (
              <View style={{ backgroundColor: '#F8FAFC', padding: 16, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: '#E2E8F0', marginTop: -12 }}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>How much space is available?</Text>
                  <TextInput 
                    style={[styles.input, { backgroundColor: '#FFFFFF' }]} 
                    placeholder={formData.parking === 'Bike & Car' ? 'e.g. 1 Bike & 1 Car' : `e.g. 2 Spaces`}
                    placeholderTextColor="#94A3B8"
                    value={formData.parkingCount}
                    onChangeText={v => updateForm('parkingCount', v)}
                  />
                </View>
                <View style={[styles.inputGroup, { marginBottom: 0 }]}>
                  <Text style={styles.label}>Parking Location</Text>
                  <View style={styles.chipRow}>
                    {['In House', 'At Street'].map(item => (
                      <TouchableOpacity 
                        key={item} 
                        style={[styles.chip, { backgroundColor: '#FFFFFF' }, formData.parkingLocation === item && styles.chipActive]} 
                        onPress={() => updateForm('parkingLocation', item)}
                      >
                        <Text style={[styles.chipText, formData.parkingLocation === item && styles.chipTextActive]}>{item}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
            )}

            <Text style={styles.label}>Preferred Tenant Type</Text>
            <View style={styles.chipRow}>
              {['Married', 'Unmarried', 'Working Boys', 'Student Boys', 'Working Girls', 'Student Girls', 'Small Family', 'Full Family'].map(item => (
                <TouchableOpacity key={item} style={[styles.chip, formData.tenantType === item && styles.chipActive]} onPress={() => updateForm('tenantType', item)}>
                  <Text style={[styles.chipText, formData.tenantType === item && styles.chipTextActive]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Fixed Bottom Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.draftBtn} onPress={handleSaveDraft}>
          <Text style={styles.draftBtnText}>Save Draft</Text>
        </TouchableOpacity>
        
        <View style={styles.bottomNavRight}>
          <TouchableOpacity style={[styles.backBtn, currentStep === 1 && { opacity: 0.5 }]} onPress={handleBack} disabled={currentStep === 1}>
            <Text style={styles.backBtnText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={currentStep < totalSteps ? handleNext : handlePublish} disabled={isPublishing} activeOpacity={0.85}>
            <LinearGradient
              colors={['#8B5CF6', '#6D28D9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.nextBtn, isPublishing && { opacity: 0.7 }]}
            >
              {isPublishing && currentStep === totalSteps ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.nextBtnText}>{currentStep < totalSteps ? 'Next' : (isEditMode ? 'Update Property' : 'Publish Property')}</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: 'transparent' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: Platform.OS === 'android' ? 40 : 12, paddingBottom: 12,
  },
  backButton: {
    width: 38, height: 38, borderRadius: 19, backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E7DFD8', justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#18181B', textAlign: 'center' },
  stepBadge: {
    backgroundColor: '#F3ECE6', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14,
  },
  stepBadgeText: { fontSize: 11, fontWeight: '700', color: '#6D28D9' },
  stepTabsRow: {
    flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 12, gap: 6,
  },
  stepTabPill: {
    flex: 1, paddingVertical: 7, borderRadius: 16, backgroundColor: '#F3ECE6', alignItems: 'center',
  },
  stepTabPillActive: {
    backgroundColor: '#7C3AED',
  },
  stepTabText: { fontSize: 11, fontWeight: '600', color: '#52525B' },
  stepTabTextActive: { color: '#FFFFFF', fontWeight: '700' },

  scrollView: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 110 },

  stepContent: {
    backgroundColor: '#FFFFFF', borderRadius: 22, padding: 20,
    borderWidth: 1, borderColor: '#EFE9E4',
    shadowColor: '#6D28D9', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05, shadowRadius: 16, elevation: 3,
  },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  stepVerticalLine: { width: 4, height: 20, backgroundColor: '#7C3AED', marginRight: 8, borderRadius: 2 },
  stepTitle: { fontSize: 18, fontWeight: '800', color: '#18181B' },

  inputGroup: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '700', color: '#27272A', marginBottom: 6 },
  input: {
    backgroundColor: '#FAF7F5',
    borderWidth: 1,
    borderColor: '#E7DFD8',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    fontSize: 14,
    color: '#18181B',
  },
  dropdownButton: {
    backgroundColor: '#FAF7F5',
    borderWidth: 1,
    borderColor: '#E7DFD8',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownText: { fontSize: 13, color: '#18181B', flex: 1 },
  row: { flexDirection: 'row' },

  imageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  imageUploadBtn: {
    width: '30%', aspectRatio: 1, borderWidth: 1.5, borderColor: '#A78BFA', borderStyle: 'dashed', borderRadius: 14,
    justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAF7FF',
  },
  imageUploadText: { fontSize: 11, fontWeight: '700', color: '#6D28D9', marginTop: 4 },
  imagePreviewBox: { width: '30%', aspectRatio: 1, borderRadius: 14, backgroundColor: '#FAF7F5', overflow: 'hidden' },
  imagePreview: { width: '100%', height: '100%', resizeMode: 'cover' },
  removeImageBtn: { position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 12, padding: 4 },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#FAF7F5', borderRadius: 18,
    borderWidth: 1, borderColor: '#E7DFD8',
  },
  chipActive: { backgroundColor: '#7C3AED', borderColor: '#7C3AED' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#52525B' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },

  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFFFFF',
    borderTopWidth: 1, borderTopColor: '#EFE9E4', paddingHorizontal: 16, paddingVertical: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
  },
  draftBtn: {
    paddingVertical: 11, paddingHorizontal: 16, backgroundColor: '#F3ECE6', borderRadius: 22,
  },
  draftBtnText: { color: '#27272A', fontWeight: '700', fontSize: 13 },

  bottomNavRight: { flexDirection: 'row', gap: 8 },
  backBtn: {
    paddingVertical: 11, paddingHorizontal: 18, backgroundColor: '#FAF7F5', borderRadius: 22, borderWidth: 1, borderColor: '#E7DFD8',
  },
  backBtnText: { color: '#52525B', fontWeight: '700', fontSize: 13 },
  nextBtn: {
    paddingVertical: 11, paddingHorizontal: 24, borderRadius: 22,
  },
  nextBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 40 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#18181B', marginBottom: 16, textAlign: 'center' },
  modalOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#F4EFEA' },
  modalOptionText: { fontSize: 16, color: '#27272A' },
  customChargeCard: { backgroundColor: '#FAF7F5', padding: 12, borderRadius: 14, marginBottom: 12, borderWidth: 1, borderColor: '#E7DFD8' },
  removeChargeBtn: { padding: 4 },
  customAmenityInputRow: { flexDirection: 'row', alignItems: 'center', width: '100%', marginTop: 4 },
  addCustomAmenityBtn: { backgroundColor: '#7C3AED', padding: 8, borderRadius: 10, marginLeft: 8 },
  addChargeBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingVertical: 7, paddingHorizontal: 14, backgroundColor: '#F5F0FF', borderRadius: 16, borderWidth: 1, borderColor: '#DDD6FE', marginTop: 4 },
  addChargeText: { fontSize: 13, fontWeight: '700', color: '#6D28D9', marginLeft: 4 },
});

export default AddPropertyScreen;
