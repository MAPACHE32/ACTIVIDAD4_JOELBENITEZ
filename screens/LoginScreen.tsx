import React, { useState } from 'react';
import { Alert, Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';
import OrangeButton from '../components/OrangeButton';
import { ensureDefaultAdmin } from '../services/admin';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }: any) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);

  async function handleLogin() {
    try {
      setLoading(true);
      await signIn(email.trim(), password);
    } catch (e: any) {
      Alert.alert('Error de inicio de sesión', e.message ?? 'No se pudo iniciar sesión');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Iniciar sesión</Text>
      <TextInput placeholder="Correo" autoCapitalize="none" keyboardType="email-address" style={styles.input} value={email} onChangeText={setEmail} />
      <TextInput placeholder="Contraseña" secureTextEntry style={styles.input} value={password} onChangeText={setPassword} />
      <View style={{ marginBottom: 10 }}>
        <Button title={loading ? 'Cargando...' : 'Entrar'} onPress={handleLogin} disabled={loading} />
      </View>
      <View style={{ height: 12 }} />
      <Button title="Crear cuenta" onPress={() => navigation.navigate('Register')} />
      <View style={{ height: 20 }} />
      <OrangeButton title={adminLoading ? 'Entrando...' : 'Entrar como Admin por defecto'} icon="person" variant="outline" onPress={async () => {
        try {
          setAdminLoading(true);
          const res = await ensureDefaultAdmin();
          Alert.alert('Admin', res.created ? 'Admin creado e iniciado' : 'Admin iniciado');
        } catch (e: any) {
          const code = e?.code ?? '';
          const msg = e?.message ?? 'No se pudo crear/iniciar el admin';
          if (code === 'auth/operation-not-allowed') {
            Alert.alert('Habilita Email/Password', 'En Firebase Console > Authentication > Sign-in method, habilita Email/Password.');
          } else if (code === 'auth/network-request-failed') {
            Alert.alert('Sin conexión', 'Verifica tu conexión a internet.');
          } else if (code === 'auth/invalid-api-key') {
            Alert.alert('Config Firebase', 'Revisa firebaseConfig.ts (apiKey/appId).');
          } else {
            Alert.alert('Error', msg);
          }
        } finally {
          setAdminLoading(false);
        }
      }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center', backgroundColor: colors.bg },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, textAlign: 'center', color: colors.primaryDark },
  input: { borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.white, borderRadius: 6, padding: 10, marginBottom: 10 },
});


