import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

// React.memo: props (isActive, color) rarely change so re-renders are skipped.
const PulseRing = React.memo(({ isActive, color = '#6c63ff', size = 160 }) => {
  const pulse = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isActive) {
      Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      // Animated.loop repeats the expand-and-fade indefinitely
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 1200, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      ).start();
    } else {
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => pulse.setValue(0));
    }
  }, [isActive]);

  // interpolate() maps 0→1 onto scale and opacity — cannot multiply Animated.Value directly
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.8] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] });

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <Animated.View style={[styles.ring, { width: size, height: size, borderRadius: size / 2, borderColor: color, transform: [{ scale: ringScale }], opacity: ringOpacity }]} />
      <View style={[styles.innerRing, { width: size * 0.75, height: size * 0.75, borderRadius: (size * 0.75) / 2, borderColor: color }]} />
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', position: 'absolute' },
  ring: { position: 'absolute', borderWidth: 2 },
  innerRing: { borderWidth: 1.5, opacity: 0.3 },
});

export default PulseRing;