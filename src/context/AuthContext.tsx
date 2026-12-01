import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';

type User = { nombre: string; email: string };
type Ctx = {
  user: User | null;
  cargando: boolean;
  registrar: (nombre: string, email: string, pass: string) => Promise<string | null>;
  login: (email: string, pass: string) => Promise<string | null>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<Ctx>({} as Ctx);
export const useAuth = () => useContext(AuthContext);

const leerUsuarios = async () =>
  JSON.parse((await AsyncStorage.getItem('usuarios')) || '[]');

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    (async () => {
      const s = await AsyncStorage.getItem('sesion');
      if (s) setUser(JSON.parse(s));
      setCargando(false);
    })();
  }, []);

  const registrar = async (nombre: string, email: string, pass: string) => {
    email = email.trim().toLowerCase();
    if (!nombre.trim() || !email || pass.length < 6)
      return 'Completa todo (contraseña mínimo 6 caracteres)';
    const usuarios = await leerUsuarios();
    if (usuarios.some((u: any) => u.email === email)) return 'Ese correo ya está registrado';
    usuarios.push({ nombre: nombre.trim(), email, pass });
    await AsyncStorage.setItem('usuarios', JSON.stringify(usuarios));
    const sesion = { nombre: nombre.trim(), email };
    await AsyncStorage.setItem('sesion', JSON.stringify(sesion));
    setUser(sesion);
    return null;
  };

  const login = async (email: string, pass: string) => {
    email = email.trim().toLowerCase();
    const usuarios = await leerUsuarios();
    const u = usuarios.find((x: any) => x.email === email && x.pass === pass);
    if (!u) return 'Correo o contraseña incorrectos';
    const sesion = { nombre: u.nombre, email: u.email };
    await AsyncStorage.setItem('sesion', JSON.stringify(sesion));
    setUser(sesion);
    return null;
  };

  const logout = async () => {
    await AsyncStorage.removeItem('sesion');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, cargando, registrar, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}