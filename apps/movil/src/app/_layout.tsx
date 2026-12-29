import { Archivo_400Regular, Archivo_600SemiBold, Archivo_700Bold, useFonts } from '@expo-google-fonts/archivo';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SesionProvider } from '../sesion/SesionProvider';
import { useTema } from '../ui/tema';

void SplashScreen.preventAutoHideAsync();

/** Un historial ilegible se muestra; nunca se borra ni se reemplaza por uno vacío. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => { void SplashScreen.hideAsync(); }, []);
  const k = useTema();
  return <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12, backgroundColor: k.background }}><Text style={{ fontSize: 22, color: k.foreground }}>Algo falló. Tus datos siguen guardados.</Text><Text selectable style={{ color: k.muted }}>{error.message}</Text><Text accessibilityRole="button" onPress={() => void retry()} style={{ fontSize: 18, paddingVertical: 12, color: k['primary-text'] }}>Reintentar</Text></View>;
}

export default function Raiz() {
  const [listas, fallo] = useFonts({ Archivo_400Regular, Archivo_600SemiBold, Archivo_700Bold });
  const k = useTema(), lista = listas || Boolean(fallo);
  useEffect(() => { if (lista) void SplashScreen.hideAsync(); }, [lista]);
  if (!lista) return null;
  return <SafeAreaProvider><SesionProvider><StatusBar style="auto" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: k.background } }} /></SesionProvider></SafeAreaProvider>;
}
