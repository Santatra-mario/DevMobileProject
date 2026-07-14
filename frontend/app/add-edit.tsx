import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Platform, ActivityIndicator, Image, ScrollView, Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeftIcon, CameraIcon, CalendarDaysIcon, UserIcon, CheckIcon } from 'react-native-heroicons/outline';
import { createMedecin, updateMedecin, Medecin } from '../lib/api';
import { useToast } from '../context/ToastContext';

export default function AddEditScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const params = useLocalSearchParams<{ medecin?: string }>();
  const medecinToEdit: Medecin | null = params.medecin ? JSON.parse(params.medecin) : null;
  const isEditing = !!medecinToEdit;

  const [nom, setNom] = useState(medecinToEdit?.nom || '');
  const [daneais, setDaneais] = useState(
    medecinToEdit?.daneais ? new Date(medecinToEdit.daneais) : new Date(1990, 0, 1)
  );
  const [photo, setPhoto] = useState(medecinToEdit?.photo || '');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const formatDateForApi = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission refusée', "Autorisez l'accès à vos photos.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });
    if (!result.canceled && result.assets[0].base64) {
      const mimeType = result.assets[0].mimeType || 'image/jpeg';
      setPhoto(`data:${mimeType};base64,${result.assets[0].base64}`);
    }
  };

  const handleSave = async () => {
    if (!nom.trim()) {
      Alert.alert('Champ manquant', 'Veuillez saisir le nom.');
      return;
    }
    const payload = { nom: nom.trim(), daneais: formatDateForApi(daneais), photo: photo.trim() || null };
    setSaving(true);

    try {
      if (isEditing) {
        await updateMedecin(medecinToEdit!.idmed, payload);
        showToast('Médecin modifié avec succès', 'success'); // ✅ vert
      } else {
        await createMedecin(payload);
        showToast('Médecin ajouté avec succès', 'success'); // ✅ vert
      }
      router.back();
    } catch (err) {
      showToast('Une erreur est survenue, veuillez réessayer', 'error'); // ❌ rouge
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-50">
      <View className="bg-teal-600 pt-14 pb-6 px-5 flex-row items-center rounded-b-3xl shadow-md">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeftIcon size={22} color="#fff" />
        </TouchableOpacity>
        <Text className="text-white text-xl font-bold">
          {isEditing ? 'Modifier le médecin' : 'Nouveau médecin'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <TouchableOpacity onPress={pickImage} className="self-center mb-6 mt-2">
          <Image
            source={{ uri: photo || 'https://via.placeholder.com/110?text=Photo' }}
            className="w-28 h-28 rounded-full bg-slate-200"
          />
          <View className="absolute bottom-0 right-0 bg-teal-600 w-9 h-9 rounded-full items-center justify-center border-2 border-white">
            <CameraIcon size={16} color="#fff" />
          </View>
        </TouchableOpacity>

        <Text className="text-slate-500 text-xs font-semibold uppercase mb-2 ml-1">Nom complet</Text>
        <View className="flex-row items-center bg-white rounded-2xl px-4 mb-5 shadow-sm">
          <UserIcon size={18} color="#0d9488" />
          <TextInput
            placeholder="Ex: Dr. Rakoto Andry"
            value={nom}
            onChangeText={setNom}
            className="flex-1 ml-3 py-3.5 text-slate-700"
          />
        </View>

        <Text className="text-slate-500 text-xs font-semibold uppercase mb-2 ml-1">Date de naissance</Text>
        <TouchableOpacity
          onPress={() => setShowDatePicker(true)}
          className="flex-row items-center bg-white rounded-2xl px-4 py-3.5 mb-5 shadow-sm"
        >
          <CalendarDaysIcon size={18} color="#0d9488" />
          <Text className="ml-3 text-slate-700">{formatDateForApi(daneais)}</Text>
        </TouchableOpacity>
        {showDatePicker && (
          <DateTimePicker
            value={daneais}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            maximumDate={new Date()}
            onChange={(event, selectedDate) => {
              setShowDatePicker(Platform.OS === 'ios');
              if (selectedDate) setDaneais(selectedDate);
            }}
          />
        )}

        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          className={`flex-row items-center justify-center bg-teal-600 rounded-2xl py-4 mt-4 shadow-lg ${saving ? 'opacity-60' : ''}`}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <CheckIcon size={20} color="#fff" />
              <Text className="text-white font-bold text-base ml-2">
                {isEditing ? 'Mettre à jour' : 'Ajouter le médecin'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}