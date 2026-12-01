import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../context/AuthContext';

type Tarea = { id: string; texto: string; hecha: boolean };

export default function Home() {
  const { user, logout } = useAuth();
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [texto, setTexto] = useState('');
  const [listo, setListo] = useState(false);
  const clave = `tareas_${user?.email}`;

  useEffect(() => {
    (async () => {
      const t = await AsyncStorage.getItem(clave);
      if (t) setTareas(JSON.parse(t));
      setListo(true);
    })();
  }, [clave]);

  useEffect(() => {
    if (listo) AsyncStorage.setItem(clave, JSON.stringify(tareas));
  }, [tareas, listo]);

  const agregar = () => {
    if (!texto.trim()) return;
    setTareas([{ id: Date.now().toString(), texto: texto.trim(), hecha: false }, ...tareas]);
    setTexto('');
  };
  const alternar = (id: string) =>
    setTareas(tareas.map(t => (t.id === id ? { ...t, hecha: !t.hecha } : t)));
  const borrar = (id: string) => setTareas(tareas.filter(t => t.id !== id));

  return (
    <View style={s.contenedor}>
      <View style={s.encabezado}>
        <Text style={s.titulo}>Hola, {user?.nombre} 👋</Text>
        <Pressable onPress={logout}><Text style={s.salir}>Salir</Text></Pressable>
      </View>

      <View style={s.fila}>
        <TextInput style={[s.input, { flex: 1 }]} placeholder="Nuevo pendiente"
          value={texto} onChangeText={setTexto} onSubmitEditing={agregar} />
        <Pressable style={s.boton} onPress={agregar}><Text style={s.botonTxt}>+</Text></Pressable>
      </View>

      <FlatList
        data={tareas}
        keyExtractor={t => t.id}
        ListEmptyComponent={<Text style={s.vacio}>No tienes pendientes 🎉</Text>}
        renderItem={({ item }) => (
          <View style={s.item}>
            <Pressable style={{ flex: 1 }} onPress={() => alternar(item.id)}>
              <Text style={[s.texto, item.hecha && s.hecha]}>
                {item.hecha ? '✅ ' : '⬜ '}{item.texto}
              </Text>
            </Pressable>
            <Pressable onPress={() => borrar(item.id)}><Text>🗑️</Text></Pressable>
          </View>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#eef2ff', padding: 16, width: '100%', maxWidth: 600, alignSelf: 'center' },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  titulo: { fontSize: 20, fontWeight: '700', color: '#312e81' },
  salir: { color: '#dc2626', fontWeight: '600' },
  fila: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#c7d2fe', borderRadius: 10, padding: 12, fontSize: 16 },
  boton: { backgroundColor: '#4f46e5', borderRadius: 10, paddingHorizontal: 20, justifyContent: 'center' },
  botonTxt: { color: '#fff', fontSize: 22, fontWeight: '700' },
  item: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 8, gap: 8 },
  texto: { fontSize: 16 },
  hecha: { textDecorationLine: 'line-through', color: '#9ca3af' },
  vacio: { textAlign: 'center', color: '#6b7280', marginTop: 32 },
});