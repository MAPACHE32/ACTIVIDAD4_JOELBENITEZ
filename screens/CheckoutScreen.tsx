import React, { useState } from 'react';
import { ActivityIndicator, Alert, Button, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { useCart } from '../context/CartContext';
import { createOrder } from '../services/firestore';
import { useAuth } from '../context/AuthContext';

export default function CheckoutScreen({ navigation }: any) {
  const { items, clear, total } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const fakeUserId = 'demo-user';

  async function handlePlaceOrder() {
    if (items.length === 0) {
      Alert.alert('Carrito vacío', 'Agrega productos antes de ordenar.');
      return;
    }
    setLoading(true);
    try {
      const orderItems = items.map(i => ({
        productId: i.productId,
        name: i.product.name,
        price: i.product.price,
        quantity: i.quantity,
      }));
      const userId = user?.uid ?? 'anon';
      await createOrder({ userId, items: orderItems });
      clear();
      Alert.alert('Pedido realizado', 'Tu pedido fue registrado.');
      navigation.replace('Pedidos');
    } catch (e) {
      Alert.alert('Error', 'No se pudo registrar el pedido.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Confirmar pedido</Text>
      <Text>Total: ${total.toFixed(2)}</Text>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 12 }} />
      ) : (
        <Button title="Confirmar" onPress={handlePlaceOrder} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, backgroundColor: colors.bg },
  title: { fontSize: 18, fontWeight: 'bold', color: colors.primaryDark },
});


