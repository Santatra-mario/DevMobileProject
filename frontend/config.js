// ⚠️ IMPORTANT : Modifiez cette IP pour qu'elle corresponde à l'IP locale
// de votre ordinateur sur le réseau Wi-Fi (celui qui fait tourner le backend).
//
// Comment trouver votre IP locale :
//   - Windows : ouvrez cmd -> tapez "ipconfig" -> cherchez "Adresse IPv4"
//   - Mac/Linux : ouvrez le terminal -> tapez "ifconfig" ou "ip addr"
//
// Votre téléphone (avec Expo Go) et votre ordinateur doivent être
// connectés au MÊME réseau Wi-Fi.

const LOCAL_IP = '192.168.1.10'; // <-- Remplacez par votre IP locale
const PORT = 3000;

export const API_BASE_URL = `http://${LOCAL_IP}:${PORT}/api`;
