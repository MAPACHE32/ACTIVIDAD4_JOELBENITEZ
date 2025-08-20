import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { fetchOrdersByUser } from '../services/firestore';
import { Order } from '../types';
import { useAuth } from '../context/AuthContext';

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetchOrdersByUser(user.uid).then(setOrders).finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>Pedido #{item.id.slice(-6)}</Text>
            <Text>Estado: {item.status}</Text>
            <Text>Fecha: {item.createdAt ? item.createdAt.toLocaleString() : '-'}</Text>
            <View style={{ marginTop: 8 }}>
              {item.items.map((it) => (
                <Text key={it.productId}>• {it.name} x{it.quantity} — ${it.price.toFixed(2)}</Text>
              ))}
            </View>
          </View>
        )}
        ListEmptyComponent={<Text>No hay pedidos.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { padding: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.accent, borderRadius: 8, marginBottom: 12, backgroundColor: colors.white },
  title: { fontSize: 16, fontWeight: 'bold', marginBottom: 4, color: colors.primaryDark },
});


