import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <View style={s.contenedor}>
      <View style={s.card}>
        <Text style={s.titulo}>Iniciar sesión</Text>
        <TextInput style={s.input} placeholder="Correo" autoCapitalize="none"
          keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput style={s.input} placeholder="Contraseña" secureTextEntry
          value={pass} onChangeText={setPass} />
        {error && <Text style={s.error}>{error}</Text>}
        <Pressable style={s.boton} onPress={async () => setError(await login(email, pass))}>
          <Text style={s.botonTxt}>Entrar</Text>
        </Pressable>
        <Link href="/register" style={s.link}>¿No tienes cuenta? Regístrate</Link>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  contenedor: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#eef2ff', padding: 16 },
  card: { width: '100%', maxWidth: 420, backgroundColor: '#fff', borderRadius: 16, padding: 24, gap: 12 },
  titulo: { fontSize: 24, fontWeight: '700', color: '#312e81' },
  input: { borderWidth: 1, borderColor: '#c7d2fe', borderRadius: 10, padding: 12, fontSize: 16 },
  boton: { backgroundColor: '#4f46e5', borderRadius: 10, padding: 14, alignItems: 'center' },
  botonTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
  error: { color: '#dc2626' },
  link: { color: '#4f46e5', textAlign: 'center', marginTop: 4 },
});