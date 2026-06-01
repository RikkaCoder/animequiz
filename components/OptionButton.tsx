import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

export type OptionState = 'neutro' | 'corretto' | 'errato';

interface Props {
  label: string;
  state: OptionState;
  disabled: boolean;
  onPress: () => void;
}

const ICON: Record<OptionState, string> = {
  neutro: '',
  corretto: '✓',
  errato: '✕',
};

export function OptionButton({ label, state, disabled, onPress }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (state === 'corretto') {
      Animated.spring(scale, {
        toValue: 1.04,
        friction: 3,
        tension: 200,
        useNativeDriver: true,
      }).start(() =>
        Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }).start()
      );
    } else if (state === 'errato') {
      Animated.sequence([
        Animated.timing(translateX, { toValue: -6, duration: 100, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: 6, duration: 100, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: -4, duration: 100, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: 4, duration: 100, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: 0, duration: 100, useNativeDriver: true }),
      ]).start();
    }
  }, [state, scale, translateX]);

  const icon = ICON[state];

  return (
    <Animated.View style={{ transform: [{ scale }, { translateX }] }}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`${label}${icon ? `, ${state === 'corretto' ? 'corretto' : 'errato'}` : ''}`}
        style={({ pressed }) => [
          styles.base,
          state === 'corretto' && styles.corretto,
          state === 'errato' && styles.errato,
          pressed && !disabled && styles.pressed,
        ]}
      >
        <Text
          style={[
            styles.label,
            state === 'corretto' && styles.labelCorretto,
            state === 'errato' && styles.labelErrato,
          ]}
          numberOfLines={2}
        >
          {icon ? `${icon} ${label}` : label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: Colors.bianco,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderWidth: 2,
    borderColor: Colors.grigioMedio,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  pressed: { backgroundColor: Colors.grigioChiaro },
  corretto: { backgroundColor: Colors.verdeChiaro, borderColor: Colors.verde },
  errato: { backgroundColor: Colors.rossoErroreChiaro, borderColor: Colors.rossoErrore },
  label: {
    fontSize: Typography.sizes.body,
    fontWeight: '600',
    color: Colors.grigioScuro,
    textAlign: 'center',
  },
  labelCorretto: { color: '#3B6D11' },
  labelErrato: { color: '#A32D2D' },
});
