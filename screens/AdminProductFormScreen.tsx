import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { createOrUpdateProduct, fetchProduct, testFirestoreWrite } from '../services/firestore';
import { Product } from '../types';
import OrangeButton from '../components/OrangeButton';
import { colors } from '../theme';

export default function AdminProductFormScreen({ route, navigation }: any) {
  const productId: string | undefined = route?.params?.productId;
  const isEditing = Boolean(productId);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!productId) return;
    fetchProduct(productId).then((p) => {
      if (!p) return;
      setName(p.name);
      setDescription(p.description);
      setPrice(String(p.price));
      setStock(String(p.stock));
      setImageUrl('');
    });
  }, [productId]);

  async function handleSave() {
    try {
      setLoading(true);
      // Diagnóstico rápido: probar escritura
      const write = await testFirestoreWrite();
      if (!write.ok) {
        Alert.alert('Error de permisos', write.error ?? 'No se pudo escribir en Firestore');
        return;
      }
      const payload: Partial<Product> & { id?: string } = {
        id: productId,
        name: name.trim(),
        description: description.trim(),
        price: Number(String(price).replace(',', '.')),
        stock: Number(String(stock).replace(',', '.')),
        // Imagen deshabilitada por solicitud
      };
      if (!payload.name || !payload.description || isNaN(payload.price!) || isNaN(payload.stock!)) {
        Alert.alert('Datos inválidos', 'Completa todos los campos correctamente.');
        return;
      }
      await createOrUpdateProduct(payload);
      Alert.alert('Éxito', `Producto ${isEditing ? 'actualizado' : 'creado'} correctamente`);
      navigation.goBack();
    } catch (e: any) {
      Alert.alert('Error al guardar', e?.message ?? 'No se pudo guardar el producto');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isEditing ? 'Editar' : 'Nuevo'} producto</Text>
      <TextInput placeholder="Nombre" style={styles.input} value={name} onChangeText={setName} />
      <TextInput placeholder="Descripción" style={styles.input} value={description} onChangeText={setDescription} />
      <TextInput placeholder="Precio" keyboardType="decimal-pad" style={styles.input} value={price} onChangeText={setPrice} />
      <TextInput placeholder="Stock" keyboardType="number-pad" style={styles.input} value={stock} onChangeText={setStock} />
      {/* Campo de imagen removido */}
      <OrangeButton title={loading ? 'Guardando...' : 'Guardar'} icon="save" onPress={handleSave} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 10, backgroundColor: colors.bg },
  title: { fontSize: 18, fontWeight: 'bold', color: colors.primaryDark },
  input: { borderWidth: 1, borderColor: colors.accent, borderRadius: 6, padding: 10, backgroundColor: colors.white },
  preview: { marginVertical: 10 },
});


