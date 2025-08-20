import React, { useEffect, useState, useCallback } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { fetchProducts, deleteProduct, subscribeProducts } from '../services/firestore';
import { Product } from '../types';
import OrangeButton from '../components/OrangeButton';
import { colors } from '../theme';
import { useFocusEffect } from '@react-navigation/native';

export default function AdminDashboardScreen({ navigation }: any) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setLoading(true);
      const list = await fetchProducts();
      setProducts(list);
    } catch (e: any) {
      Alert.alert('Error al cargar', e?.message ?? 'No se pudieron obtener productos');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const unsub = subscribeProducts(setProducts);
    return () => unsub();
  }, []);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Panel de administrador</Text>
        <OrangeButton title="Nuevo" icon="add" onPress={() => navigation.navigate('ProductoForm')} />
      </View>
      <FlatList
        refreshing={loading}
        onRefresh={load}
        data={products}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text>{item.description}</Text>
            <Text>${item.price.toFixed(2)} • Stock: {item.stock}</Text>
            <View style={styles.row}>
              <OrangeButton title="Editar" icon="pencil" variant="outline" onPress={() => navigation.navigate('ProductoForm', { productId: item.id })} />
              <OrangeButton title="Eliminar" icon="trash" variant="danger" onPress={async () => {
                Alert.alert('Confirmar', '¿Eliminar este producto?', [
                  { text: 'Cancelar' },
                  { text: 'Eliminar', style: 'destructive', onPress: async () => {
                    try {
                      await deleteProduct(item.id);
                    } catch (e: any) {
                      Alert.alert('Error al eliminar', e?.message ?? 'No se pudo eliminar');
                    }
                  } }
                ]);
              }} />
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.bg },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 20, fontWeight: 'bold', color: colors.primaryDark },
  card: { padding: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.accent, borderRadius: 10, marginBottom: 12, backgroundColor: colors.white },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: colors.primary, marginBottom: 4 },
  row: { flexDirection: 'row', gap: 8, marginTop: 8 },
  
});


