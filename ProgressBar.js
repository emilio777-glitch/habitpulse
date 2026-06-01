import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';

// React.memo: progress is a stable Animated.Value ref, so this never re-renders.
const ProgressBar = React.memo(({ progress, color, totalWidth }) => {
  // scaleX shrinks the bar — supported by useNativeDriver unlike width/flex
  const barScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.001, 1] });
  // translateX keeps the bar anchored to the left edge as it shrinks
  const barTranslate = progress.interpolate({ inputRange: [0, 1], outputRange: [-totalWidth / 2, 0] });

  return (
    <View style={[styles.track, { width: totalWidth }]}>
      <Animated.View style={[styles.fill, { width: totalWidth, backgroundColor: color, transform: [{ translateX: barTranslate }, { scaleX: barScale }] }]} />
    </View>
  );
});

const styles = StyleSheet.create({
  track: { height: 4, borderRadius: 2, backgroundColor: '#1a1a2e', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
});

export { ProgressBar };
