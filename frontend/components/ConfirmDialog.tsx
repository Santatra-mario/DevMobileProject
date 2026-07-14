import React, { useEffect, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, Animated } from 'react-native';
import { BlurView } from 'expo-blur';
import { ExclamationTriangleIcon } from 'react-native-heroicons/solid';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  visible, title, message, confirmText = 'Confirmer', cancelText = 'Annuler',
  danger = false, onConfirm, onCancel,
}: ConfirmDialogProps) {
  const scale = useRef(new Animated.Value(0.85)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, friction: 8, tension: 80, useNativeDriver: true }),
      ]).start();
    } else {
      scale.setValue(0.85);
      opacity.setValue(0);
    }
  }, [visible]);

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onCancel}>
      <BlurView intensity={30} tint="dark" className="flex-1 items-center justify-center px-6">
        <Animated.View
          style={{ opacity, transform: [{ scale }] }}
          className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl"
        >
          <View className={`w-14 h-14 rounded-full items-center justify-center mb-4 ${danger ? 'bg-red-100' : 'bg-teal-100'}`}>
            <ExclamationTriangleIcon size={28} color={danger ? '#dc2626' : '#0d9488'} />
          </View>
          <Text className="text-lg font-bold text-slate-800 mb-1">{title}</Text>
          <Text className="text-sm text-slate-500 mb-6">{message}</Text>
          <View className="flex-row" style={{ gap: 12 }}>
            <TouchableOpacity onPress={onCancel} className="flex-1 py-3 rounded-xl bg-slate-100 items-center">
              <Text className="text-slate-700 font-semibold">{cancelText}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              className={`flex-1 py-3 rounded-xl items-center ${danger ? 'bg-red-600' : 'bg-teal-600'}`}
            >
              <Text className="text-white font-semibold">{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </BlurView>
    </Modal>
  );
}