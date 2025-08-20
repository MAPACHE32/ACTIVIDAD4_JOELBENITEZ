import React, { useEffect, useState, useCallback } from 'react';
import { ActivityIndicator, Button, FlatList, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { fetchProducts, seedProductsIfEmpty, testFirestoreConnection, subscribeProducts } from '../services/firestore';
import { Alert } from 'react-native';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { isAdminUser } from '../config/roles';
import { colors } from '../theme';
import OrangeButton from '../components/OrangeButton';
import { useFocusEffect } from '@react-navigation/native';

export default function ProductsScreen({ navigation }: any) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { user } = useAuth();

  const refreshProducts = useCallback(async () => {
    try {
      const list = await fetchProducts();
      setProducts(list);
    } catch {
      // noop
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const list = await fetchProducts();
        if (list.length === 0) {
          await seedProductsIfEmpty();
          const newList = await fetchProducts();
          setProducts(newList);
        } else {
          setProducts(list);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useFocusEffect(
    useCallback(() => {
      // Al volver a esta pantalla, refrescar la lista por si hubo cambios (crear/editar)
      refreshProducts();
      // Suscripción en tiempo real
      const unsub = subscribeProducts(setProducts);
      return () => unsub();
    }, [refreshProducts])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.actions}>
        <OrangeButton title="Cargar ejemplos" icon="download" onPress={async () => { await seedProductsIfEmpty(); const list = await fetchProducts(); setProducts(list); }} />
        <View style={{ height: 8 }} />
        <OrangeButton title="Probar conexión" icon="cloud" variant="outline" onPress={async () => {
          const res = await testFirestoreConnection();
          if (res.ok) Alert.alert('Firestore', 'Conexión OK');
          else Alert.alert('Firestore error', res.error ?? 'Error desconocido');
        }} />
        <View style={{ height: 8 }} />
        <OrangeButton title="Actualizar" icon="refresh" variant="outline" onPress={refreshProducts} />
      </View>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.title}>{item.name}</Text>
            <Text>{item.description}</Text>
            <Text>${item.price.toFixed(2)} • Stock: {item.stock}</Text>
            <View style={styles.row}>
              <OrangeButton title="Agregar" icon="cart" onPress={() => addToCart(item)} />
              {isAdminUser(user) && (
                <OrangeButton title="Editar" icon="pencil" variant="outline" onPress={() => navigation.navigate('ProductoForm', { productId: item.id })} />
              )}
            </View>
          </View>
        )}
        ListEmptyComponent={<Text>No hay productos.</Text>}
      />
      <View style={styles.footer}>
        <OrangeButton title="Ver Carrito" icon="cart-outline" variant="outline" onPress={() => navigation.navigate('Carrito')} />
        {isAdminUser(user) && <OrangeButton title="Nuevo Producto" icon="add" onPress={() => navigation.navigate('ProductoForm')} />}
        {user && <OrangeButton title="Pedidos" icon="clipboard" variant="outline" onPress={() => navigation.navigate('Pedidos')} />} 
        {isAdminUser(user) && <OrangeButton title="Admin" icon="settings" variant="outline" onPress={() => navigation.navigate('Admin')} />} 
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.bg },
  actions: { marginBottom: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  item: { padding: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.accent, gap: 6, backgroundColor: colors.white, borderRadius: 8, marginBottom: 10 },
  title: { fontSize: 16, fontWeight: 'bold', color: colors.primaryDark },
  row: { flexDirection: 'row', gap: 8, marginTop: 8 },
  footer: { padding: 12, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.accent },
});


