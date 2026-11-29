import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useTasks } from '../../src/context/TasksContext';

export default function TaskDetailScreen(): React.JSX.Element {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { getTaskById, deleteTask, toggleTaskDone } = useTasks();

  const numericId = Number(id);
  const isValidId =
    typeof id === 'string' &&
    /^\d+$/.test(id.trim()) &&
    Number.isSafeInteger(numericId) &&
    numericId > 0;
  const task = isValidId ? getTaskById(numericId) : undefined;

  if (!task) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: '404 Not Found' }} />
        <View style={styles.card}>
          <Text style={styles.notFoundCode}>404</Text>
          <Text style={styles.notFoundTitle}>Not Found</Text>
          <Text style={styles.notFoundText}>
            No task found for &ldquo;{id ?? 'unknown'}&rdquo;. The requested route or task does not exist.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/')}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.primaryButtonText}>Back to Task List</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const handleDelete = (): void => {
    deleteTask(task.id);
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: task.title }} />

      <View style={styles.card}>
        <Text style={styles.title}>{task.title}</Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Status:</Text>
          <Text style={styles.metaValue}>{task.done ? 'Completed' : 'Open'}</Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Priority:</Text>
          <Text style={styles.metaValue}>{task.priority}</Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Due Date:</Text>
          <Text style={styles.metaValue}>{task.dueDate}</Text>
        </View>

        <View style={styles.notesSection}>
          <Text style={styles.metaLabel}>Notes:</Text>
          <Text style={styles.notesText}>
            {task.notes ? task.notes : 'No additional notes.'}
          </Text>
        </View>

        <View style={styles.buttonGroup}>
          <Pressable
            accessibilityRole="button"
            onPress={() => toggleTaskDone(task.id)}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.secondaryButtonText}>
              {task.done ? 'Mark as Open' : 'Mark as Completed'}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={handleDelete}
            style={({ pressed }) => [
              styles.deleteButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.deleteButtonText}>Delete Task</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F6F5FB',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  metaLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4B5563',
  },
  metaValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  notesSection: {
    gap: 6,
    marginTop: 4,
  },
  notesText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#374151',
  },
  notFoundCode: {
    fontSize: 32,
    fontWeight: '900',
    color: '#DC2626',
  },
  notFoundTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#B91C1C',
  },
  notFoundText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#374151',
  },
  buttonGroup: {
    marginTop: 10,
    gap: 10,
  },
  primaryButton: {
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: '#5B21B6',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    paddingHorizontal: 16,
  },
  primaryButtonText: {
    color: '#FACC15',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  secondaryButtonText: {
    color: '#5B21B6',
    fontSize: 15,
    fontWeight: '700',
  },
  deleteButton: {
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.82,
  },
});
