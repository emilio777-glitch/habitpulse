import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Easing,
    FlatList,
    SafeAreaView, StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import HabitRow from './components/HabitRow';
import { ProgressBar } from './components/ProgressBar';
import PulseRing from './components/PulseRing';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PROGRESS_BAR_WIDTH = SCREEN_WIDTH - 80;

const DURATIONS = [
  { label: '5 min', seconds: 300 },
  { label: '15 min', seconds: 900 },
  { label: '25 min', seconds: 1500 },
];

const HABITS = [
  { id: '1', name: 'Morning Meditation', category: 'Mindfulness', streak: 42, xp: 2100, completedDays: 42 },
  { id: '2', name: 'Deep Work Block', category: 'Focus', streak: 31, xp: 1980, completedDays: 38 },
  { id: '3', name: 'Cold Shower', category: 'Discipline', streak: 28, xp: 1750, completedDays: 28 },
  { id: '4', name: 'Evening Reading', category: 'Learning', streak: 21, xp: 1540, completedDays: 30 },
  { id: '5', name: 'Strength Training', category: 'Fitness', streak: 18, xp: 1320, completedDays: 25 },
  { id: '6', name: 'Journaling', category: 'Reflection', streak: 15, xp: 1200, completedDays: 22 },
  { id: '7', name: 'Language Practice', category: 'Learning', streak: 14, xp: 1050, completedDays: 20 },
  { id: '8', name: 'No Social Media', category: 'Focus', streak: 12, xp: 960, completedDays: 18 },
  { id: '9', name: 'Gratitude Log', category: 'Mindfulness', streak: 10, xp: 820, completedDays: 15 },
  { id: '10', name: 'Stretching Routine', category: 'Fitness', streak: 9, xp: 720, completedDays: 14 },
  { id: '11', name: 'Coding Practice', category: 'Learning', streak: 8, xp: 640, completedDays: 12 },
  { id: '12', name: 'Healthy Meal Prep', category: 'Nutrition', streak: 7, xp: 560, completedDays: 11 },
  { id: '13', name: 'Hydration Goal', category: 'Health', streak: 6, xp: 480, completedDays: 10 },
  { id: '14', name: 'Evening Walk', category: 'Fitness', streak: 5, xp: 400, completedDays: 9 },
  { id: '15', name: 'No Caffeine After 2pm', category: 'Health', streak: 3, xp: 240, completedDays: 6 },
];

const THEMES = { active: '#6c63ff', warning: '#ff8c42', complete: '#00d4aa' };

export default function App() {
  const [selectedDuration, setSelectedDuration] = useState(DURATIONS[2]);
  const [timeRemaining, setTimeRemaining] = useState(DURATIONS[2].seconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const intervalRef = useRef(null);

  const progress = useRef(new Animated.Value(1)).current;
  const timerScale = useRef(new Animated.Value(1)).current;
  const completionOpacity = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const progressRatio = timeRemaining / selectedDuration.seconds;
  const themeColor = isComplete ? THEMES.complete : progressRatio < 0.2 ? THEMES.warning : THEMES.active;

  const startProgressAnimation = useCallback((duration) => {
    Animated.timing(progress, {
      toValue: 0,
      duration: duration * 1000,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const resetProgressAnimation = useCallback(() => {
    progress.stopAnimation();
    progress.setValue(1);
  }, [progress]);

  const animateButtonPress = () => {
    Animated.sequence([
      Animated.spring(buttonScale, { toValue: 0.92, useNativeDriver: true, speed: 50, bounciness: 8 }),
      Animated.spring(buttonScale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 12 }),
    ]).start();
  };

  useEffect(() => {
    if (isRunning && !isComplete) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, isComplete]);

  const handleSessionComplete = () => {
    setIsRunning(false);
    setIsComplete(true);
    setSessionCount((c) => c + 1);
    resetProgressAnimation();
    Animated.parallel([
      Animated.timing(completionOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(timerScale, { toValue: 1.08, useNativeDriver: true, bounciness: 6 }),
    ]).start();
  };

  const handleStartPause = () => {
    animateButtonPress();
    if (isComplete) return;
    if (isRunning) {
      progress.stopAnimation();
      setIsRunning(false);
    } else {
      setIsRunning(true);
      startProgressAnimation(timeRemaining);
    }
  };

  const handleReset = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setIsComplete(false);
    setTimeRemaining(selectedDuration.seconds);
    resetProgressAnimation();
    Animated.sequence([
      Animated.spring(timerScale, { toValue: 0.95, useNativeDriver: true, speed: 40, bounciness: 4 }),
      Animated.spring(timerScale, { toValue: 1, useNativeDriver: true, speed: 15, bounciness: 10 }),
    ]).start();
    completionOpacity.setValue(0);
  };

  const handleSelectDuration = (dur) => {
    if (isRunning) return;
    setSelectedDuration(dur);
    setTimeRemaining(dur.seconds);
    setIsComplete(false);
    resetProgressAnimation();
    completionOpacity.setValue(0);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const keyExtractor = useCallback((item) => item.id, []);
  const renderItem = useCallback(({ item, index }) => (
    <HabitRow habit={item} rank={index} />
  ), []);

  const timerTextOpacity = completionOpacity.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0a0f" />

      <View style={styles.header}>
        <Text style={styles.appName}>HABIT PULSE</Text>
        <View style={styles.sessionBadge}>
          <Text style={styles.sessionCount}>{sessionCount} {sessionCount === 1 ? 'session' : 'sessions'}</Text>
        </View>
      </View>

      <View style={styles.durationRow}>
        {DURATIONS.map((dur) => (
          <TouchableOpacity
            key={dur.label}
            style={[styles.durationChip, selectedDuration.label === dur.label && { borderColor: themeColor, backgroundColor: themeColor + '18' }]}
            onPress={() => handleSelectDuration(dur)}
          >
            <Text style={[styles.durationChipText, selectedDuration.label === dur.label && { color: themeColor }]}>
              {dur.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.timerSection}>
        <PulseRing isActive={isRunning} color={themeColor} size={180} />
        <Animated.View style={[styles.timerCircle, { transform: [{ scale: timerScale }] }]}>
          <View style={[styles.timerInner, { borderColor: themeColor + '40' }]}>
            <Animated.Text style={[styles.timerText, { opacity: timerTextOpacity }]}>
              {formatTime(timeRemaining)}
            </Animated.Text>
            <Animated.View style={[styles.completionOverlay, { opacity: completionOpacity }]} pointerEvents="none">
              <Text style={styles.completionEmoji}>✓</Text>
              <Text style={[styles.completionText, { color: THEMES.complete }]}>Done!</Text>
            </Animated.View>
          </View>
        </Animated.View>
      </View>

      <View style={styles.progressSection}>
        <ProgressBar progress={progress} color={themeColor} totalWidth={PROGRESS_BAR_WIDTH} />
        <Text style={styles.progressLabel}>
          {isComplete ? 'Session complete' : isRunning ? 'Focus time remaining' : 'Ready to focus'}
        </Text>
      </View>

      <View style={styles.controls}>
        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
          <TouchableOpacity
            style={[styles.mainButton, { backgroundColor: isComplete ? THEMES.complete + '22' : themeColor + '22', borderColor: isComplete ? THEMES.complete : themeColor }]}
            onPress={handleStartPause}
          >
            <Text style={[styles.mainButtonText, { color: isComplete ? THEMES.complete : themeColor }]}>
              {isComplete ? 'Complete' : isRunning ? 'Pause' : 'Start'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
        <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
          <Text style={styles.resetButtonText}>Reset</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.leaderboardHeader}>
        <Text style={styles.leaderboardTitle}>Habit Leaderboard</Text>
        <Text style={styles.leaderboardSubtitle}>by streak</Text>
      </View>

      <FlatList
        data={HABITS}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={6}
        maxToRenderPerBatch={4}
        windowSize={5}
        removeClippedSubviews={true}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0f' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8 },
  appName: { color: '#e8e8f0', fontSize: 18, fontWeight: '800', letterSpacing: 4 },
  sessionBadge: { backgroundColor: '#1a1a2e', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  sessionCount: { color: '#555570', fontSize: 12, fontWeight: '600' },
  durationRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 24 },
  durationChip: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#2a2a3e' },
  durationChipText: { color: '#555570', fontSize: 13, fontWeight: '600' },
  timerSection: { alignItems: 'center', justifyContent: 'center', height: 220, marginVertical: 8 },
  timerCircle: { width: 180, height: 180, borderRadius: 90, backgroundColor: '#0f0f1a', alignItems: 'center', justifyContent: 'center' },
  timerInner: { width: 164, height: 164, borderRadius: 82, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  timerText: { color: '#e8e8f0', fontSize: 44, fontWeight: '200', letterSpacing: 2, position: 'absolute' },
  completionOverlay: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  completionEmoji: { fontSize: 32, color: '#00d4aa' },
  completionText: { fontSize: 14, fontWeight: '700', letterSpacing: 2, marginTop: 2 },
  progressSection: { alignItems: 'center', paddingHorizontal: 40, marginVertical: 12, gap: 8 },
  progressLabel: { color: '#333350', fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, paddingVertical: 12, paddingHorizontal: 40 },
  mainButton: { paddingHorizontal: 48, paddingVertical: 14, borderRadius: 30, borderWidth: 1.5 },
  mainButtonText: { fontSize: 16, fontWeight: '700', letterSpacing: 1 },
  resetButton: { paddingHorizontal: 24, paddingVertical: 14, borderRadius: 30, borderWidth: 1, borderColor: '#2a2a3e' },
  resetButtonText: { color: '#555570', fontSize: 14, fontWeight: '600' },
  leaderboardHeader: { flexDirection: 'row', alignItems: 'baseline', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8, borderTopWidth: 1, borderTopColor: '#1a1a2e', gap: 8 },
  leaderboardTitle: { color: '#e8e8f0', fontSize: 14, fontWeight: '700', letterSpacing: 0.5 },
  leaderboardSubtitle: { color: '#333350', fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase' },
  list: { flex: 1 },
  listContent: { paddingBottom: 24 },
});