import React, { PureComponent } from 'react';
import { StyleSheet, Text, View } from 'react-native';

// PureComponent does shallow prop comparison before every render.
// The parent updates timeRemaining every second — without this,
// all 15 rows would re-render every tick even though their data never changes.
class HabitRow extends PureComponent {
  render() {
    const { habit, rank } = this.props;
    const rankColors = ['#FFD700', '#C0C0C0', '#CD7F32'];
    const rankColor = rankColors[rank] || '#3a3a4a';
    const isTop3 = rank < 3;

    return (
      <View style={[styles.row, isTop3 && styles.rowHighlight]}>
        <View style={[styles.rankBadge, { borderColor: rankColor }]}>
          <Text style={[styles.rankText, { color: rankColor }]}>{rank + 1}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.habitName}>{habit.name}</Text>
          <Text style={styles.habitMeta}>{habit.category} · {habit.completedDays} days</Text>
        </View>
        <View style={styles.stats}>
          <Text style={styles.streak}>🔥 {habit.streak}</Text>
          <Text style={styles.xp}>{habit.xp} XP</Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#1a1a2e' },
  rowHighlight: { backgroundColor: 'rgba(255, 215, 0, 0.04)' },
  rankBadge: { width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  rankText: { fontSize: 13, fontWeight: '700' },
  info: { flex: 1 },
  habitName: { color: '#e8e8f0', fontSize: 15, fontWeight: '600', marginBottom: 2 },
  habitMeta: { color: '#555570', fontSize: 12 },
  stats: { alignItems: 'flex-end' },
  streak: { fontSize: 13, color: '#ff8c42' },
  xp: { fontSize: 12, color: '#7b7baa', fontWeight: '600' },
});

export default HabitRow;