import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getMedecinById, Medecin } from '../../lib/api';

export default function DetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [medecin, setMedecin] = useState<Medecin | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMedecinById(Number(id)).then(setMedecin).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 60 }} />;
  if (!medecin) return <Text style={{ textAlign: 'center', marginTop: 60 }}>Médecin introuvable.</Text>;

  return (
    <View style={styles.container}>
      <Image source={{ uri: medecin.photo || 'https://via.placeholder.com/150?text=Dr' }} style={styles.photo} />
      <Text style={styles.name}>{medecin.nom}</Text>
      <Text style={styles.info}>Né(e) le {new Date(medecin.daneais).toLocaleDateString('fr-FR')}</Text>
      <Text style={styles.info}>ID : {medecin.idmed}</Text>
      <TouchableOpacity
        style={styles.editButton}
        onPress={() => router.push({ pathname: '/add-edit' as any, params: { medecin: JSON.stringify(medecin) } })}
      >
        <Ionicons name="pencil" size={18} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.editButtonText}>Modifier</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 24, backgroundColor: '#fff' },
  photo: { width: 140, height: 140, borderRadius: 70, backgroundColor: '#e5e7eb', marginTop: 20, marginBottom: 16 },
  name: { fontSize: 22, fontWeight: '700', marginBottom: 20 },
  info: { fontSize: 15, color: '#374151', marginBottom: 8 },
  editButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#2563eb', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 24, marginTop: 24 },
  editButtonText: { color: '#fff', fontWeight: '700' },
});