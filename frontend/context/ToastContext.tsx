import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, Easing } from 'react-native';
import {
  CheckCircleIcon, InformationCircleIcon, ExclamationTriangleIcon, XMarkIcon,
} from 'react-native-heroicons/solid';

type ToastType = 'success' | 'info' | 'warning' | 'error';

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export const useToast = () => useContext(ToastContext);

const TOAST_DURATION = 4000; // 4 secondes

const TOAST_CONFIG: Record<ToastType, { bg: string; textColor: string; icon: React.ElementType; iconColor: string }> = {
  success: { bg: 'bg-green-100',  textColor: 'text-green-800', icon: CheckCircleIcon,          iconColor: '#166534' },
  info:    { bg: 'bg-sky-600',    textColor: 'text-white',      icon: InformationCircleIcon,    iconColor: '#fff' },
  warning: { bg: 'bg-orange-500', textColor: 'text-white',      icon: ExclamationTriangleIcon,  iconColor: '#fff' },
  error:   { bg: 'bg-red-600',    textColor: 'text-white',      icon: ExclamationTriangleIcon,  iconColor: '#fff' },
};

function ToastBubble({ item, onDismiss }: { item: ToastItem; onDismiss: (id: number) => void }) {
  const translateY = useRef(new Animated.Value(20)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const config = TOAST_CONFIG[item.type];
  const Icon = config.icon;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, { toValue: 0, duration: 250, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, { toValue: 20, duration: 200, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start(() => onDismiss(item.id));
    }, TOAST_DURATION);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View
      style={{ transform: [{ translateY }], opacity }}
      className={`flex-row items-center ${config.bg} rounded-2xl px-4 py-3 mb-2 shadow-lg`}
    >
      <Icon size={20} color={config.iconColor} />
      <Text className={`${config.textColor} font-medium ml-2 flex-1`} numberOfLines={2}>
        {item.message}
      </Text>
      <TouchableOpacity onPress={() => onDismiss(item.id)} className="ml-2">
        <XMarkIcon size={16} color={config.iconColor} />
      </TouchableOpacity>
    </Animated.View>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = nextId.current++;
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Positionné en bas à droite, au-dessus du bouton flottant "+" */}
      <View pointerEvents="box-none" style={{ position: 'absolute', bottom: 110, right: 16, maxWidth: 300, zIndex: 50 }}>
        {toasts.map((t) => (
          <ToastBubble key={t.id} item={t} onDismiss={dismiss} />
        ))}
      </View>
    </ToastContext.Provider>
  );
}