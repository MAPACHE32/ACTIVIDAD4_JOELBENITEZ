import React from 'react';
import { GestureResponderEvent, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

type Variant = 'primary' | 'outline' | 'danger';

export default function OrangeButton({
  title,
  onPress,
  icon,
  variant = 'primary',
  style,
  disabled,
}: {
  title: string;
  onPress: (event: GestureResponderEvent) => void;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: Variant;
  style?: ViewStyle;
  disabled?: boolean;
}) {
  const containerStyle = [
    styles.base,
    variant === 'primary' && styles.primary,
    variant === 'outline' && styles.outline,
    variant === 'danger' && styles.danger,
    disabled && { opacity: 0.6 },
    style,
  ];
  const color = variant === 'outline' ? colors.primaryDark : colors.white;
  return (
    <TouchableOpacity style={containerStyle} onPress={onPress} disabled={disabled}>
      {icon ? <Ionicons name={icon} size={18} color={color} style={{ marginRight: 8 }} /> : null}
      <Text style={[styles.text, { color }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  danger: {
    backgroundColor: '#c0392b',
  },
  text: {
    fontWeight: 'bold',
  },
});


