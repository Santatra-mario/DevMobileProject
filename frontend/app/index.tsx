import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import {
  MagnifyingGlassIcon, PlusIcon, PencilSquareIcon, TrashIcon,
  CalendarDaysIcon, XCircleIcon, ExclamationCircleIcon,
} from 'react-native-heroicons/outline';
import { getMedecins, deleteMedecin, Medecin } from '../lib/api';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../context/ToastContext';

export default function HomeScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const [medecins, setMedecins] = useState<Medecin[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Medecin | null>(null);

  const fetchMedecins = async (searchTerm = '') => {
    try {
      setError(null);
      const data = await getMedecins(searchTerm);
      setMedecins(data);
    } catch (err) {
      setError("Impossible de contacter le serveur. Vérifiez votre connexion.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchMedecins(search);
    }, [])
  );

  const handleSearch = (text: string) => {
    setSearch(text);
    fetchMedecins(text);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    const nom = toDelete.nom;
    try {
      await deleteMedecin(toDelete.idmed);
      setToDelete(null);
      fetchMedecins(search);
      showToast(`Médecin "${nom}" supprimé avec succès`, 'warning');
    } catch (err) {
      setToDelete(null);
      showToast('Une erreur est survenue, veuillez réessayer', 'error');
    }
  };

  return (
    <View className="flex-1 bg-slate-50">
      <View className="bg-teal-600 pt-14 pb-6 px-5 rounded-b-3xl shadow-md">
        <Text className="text-white text-2xl font-bold">Cabinet Médical</Text>
        <Text className="text-teal-100 text-sm mt-1">Gestion des médecins</Text>
      </View>

      <View className="px-5 -mt-5">
        <View className="flex-row items-center bg-white rounded-2xl px-4 py-3 shadow-lg">
          <MagnifyingGlassIcon size={20} color="#64748b" />
          <TextInput
            placeholder="Rechercher un médecin ou une date..."
            placeholderTextColor="#94a3b8"
            className="flex-1 ml-3 text-slate-700"
            value={search}
            onChangeText={handleSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <XCircleIcon size={20} color="#94a3b8" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#0d9488" />
          <Text className="text-slate-400 mt-3">Chargement...</Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-10">
          <ExclamationCircleIcon size={40} color="#dc2626" />
          <Text className="text-red-600 text-center mt-3">{error}</Text>
          <TouchableOpacity onPress={() => fetchMedecins(search)} className="bg-teal-600 px-6 py-3 rounded-xl mt-4">
            <Text className="text-white font-semibold">Réessayer</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={medecins}
          keyExtractor={(item) => item.idmed.toString()}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchMedecins(search); }} colors={['#0d9488']} />
          }
          ListEmptyComponent={
            <View className="items-center mt-20">
              <Text className="text-slate-400">Aucun médecin trouvé.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push({ pathname: '/details/[id]', params: { id: item.idmed.toString() } })}
              className="flex-row items-center bg-white rounded-2xl p-4 mb-3 shadow-sm"
            >
              <Image
                source={{ uri: item.photo || 'https://via.placeholder.com/60?text=Dr' }}
                className="w-14 h-14 rounded-full bg-slate-200"
              />
              <View className="flex-1 ml-4">
                <Text className="text-slate-800 font-semibold text-base">{item.nom}</Text>
                <View className="flex-row items-center mt-1">
                  <CalendarDaysIcon size={14} color="#94a3b8" />
                  <Text className="text-slate-400 text-xs ml-1">
                    {new Date(item.daneais).toLocaleDateString('fr-FR')}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => router.push({ pathname: '/add-edit', params: { medecin: JSON.stringify(item) } })}
                className="bg-teal-50 p-2.5 rounded-xl mr-2"
              >
                <PencilSquareIcon size={18} color="#0d9488" />
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.7} onPress={() => setToDelete(item)} className="bg-red-50 p-2.5 rounded-xl">
                <TrashIcon size={18} color="#dc2626" />
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />
      )}

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => router.push('/add-edit')}
        className="absolute right-6 bottom-8 bg-teal-600 w-16 h-16 rounded-full items-center justify-center shadow-lg"
      >
        <PlusIcon size={28} color="#fff" />
      </TouchableOpacity>

      <ConfirmDialog
        visible={!!toDelete}
        title="Supprimer ce médecin ?"
        message={toDelete ? `Cette action supprimera définitivement ${toDelete.nom}.` : ''}
        confirmText="Supprimer"
        cancelText="Annuler"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </View>
  );
}