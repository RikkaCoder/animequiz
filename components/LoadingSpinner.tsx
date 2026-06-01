import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Colors, Spacing } from '@/constants/theme';

interface Props {
  size?: 'small' | 'large';
}

export function LoadingSpinner({ size = 'large' }: Props) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={Colors.giallo} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
  },
});
