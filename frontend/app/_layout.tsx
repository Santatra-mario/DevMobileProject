import { Stack } from 'expo-router';
import '../global.css';
import { ToastProvider } from '../context/ToastContext';

export default function RootLayout() {
  return (
    <ToastProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="add-edit" />
        <Stack.Screen name="details/[id]" />
      </Stack>
    </ToastProvider>
  );
}