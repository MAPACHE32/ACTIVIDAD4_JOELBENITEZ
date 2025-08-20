import React from 'react';
import { Button, FlatList, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { useCart } from '../context/CartContext';

export default function CartScreen({ navigation }: any) {
  const { items, increment, decrement, removeFromCart, total } = useCart();

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(i) => i.productId}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.title}>{item.product.name}</Text>
            <Text>${item.product.price.toFixed(2)} • Cantidad: {item.quantity}</Text>
            <View style={styles.row}>
              <Button title="-" onPress={() => decrement(item.productId)} />
              <Button title="+" onPress={() => increment(item.productId)} />
              <Button title="Quitar" onPress={() => removeFromCart(item.productId)} />
            </View>
          </View>
        )}
        ListEmptyComponent={<Text>El carrito está vacío.</Text>}
      />
      <View style={styles.footer}>
        <Text style={styles.total}>Total: ${total.toFixed(2)}</Text>
        <Button title="Realizar Pedido" onPress={() => navigation.navigate('Checkout')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.bg },
  item: { padding: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.accent, gap: 6, backgroundColor: colors.white },
  title: { fontSize: 16, fontWeight: 'bold', color: colors.primaryDark },
  row: { flexDirection: 'row', gap: 8, marginTop: 8 },
  footer: { padding: 12, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.accent, gap: 8, backgroundColor: colors.white },
  total: { fontSize: 16, fontWeight: 'bold', color: colors.primaryDark },
});


