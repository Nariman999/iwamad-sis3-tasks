import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, {
  FadeInDown,
  FadeOutUp,
  LinearTransition,
} from 'react-native-reanimated';
import { useTasks } from '../src/context/TasksContext';
import { Task, TaskPriority } from '../src/types/task';

function getPriorityColors(priority: TaskPriority): { bg: string; text: string } {
  if (priority === 'High') {
    return { bg: '#FEE2E2', text: '#B91C1C' };
  }
  if (priority === 'Medium') {
    return { bg: '#FEF3C7', text: '#B45309' };
  }
  return { bg: '#EDE9FE', text: '#5B21B6' };
}

function getWebRouteKind(): 'home' | 'new' | { taskId: number } | 'not-found' {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return 'home';
  }

  const rawPathname = window.location.pathname || '/';
  const basePath = '/iwamad-sis3-tasks';
  const withoutBase = rawPathname.startsWith(basePath)
    ? rawPathname.slice(basePath.length) || '/'
    : rawPathname;

  const cleanPath = withoutBase.replace(/\/+$/, '') || '/';
  if (cleanPath === '/' || cleanPath === '') {
    return 'home';
  }
  if (cleanPath === '/new') {
    return 'new';
  }
  const taskMatch = cleanPath.match(/^\/tasks\/(\d+)$/);
  if (taskMatch) {
    return { taskId: Number(taskMatch[1]) };
  }
  return 'not-found';
}

interface TaskRowProps {
  task: Task;
  onOpen: (id: number) => void;
  onToggleDone: (id: number) => void;
  onDelete: (id: number) => void;
}

function TaskRow({ task, onOpen, onToggleDone, onDelete }: TaskRowProps): React.JSX.Element {
  const priorityStyle = getPriorityColors(task.priority);

  const renderRightActions = (): React.JSX.Element => (
    <Pressable
      accessibilityRole="button"
      onPress={() => onDelete(task.id)}
      style={({ pressed }) => [
        styles.swipeDeleteAction,
        pressed && styles.pressedDark,
      ]}
    >
      <Text style={styles.swipeDeleteText}>Delete</Text>
    </Pressable>
  );

  return (
    <Animated.View
      entering={FadeInDown.duration(220)}
      exiting={FadeOutUp.duration(180)}
      layout={LinearTransition.springify()}
      style={styles.rowWrapper}
    >
      <ReanimatedSwipeable
        renderRightActions={renderRightActions}
        rightThreshold={48}
        overshootRight={false}
        onSwipeableOpen={(direction) => {
          if (direction === 'right') {
            onDelete(task.id);
          }
        }}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => onOpen(task.id)}
          onLongPress={() => onToggleDone(task.id)}
          delayLongPress={300}
          style={({ pressed }) => [
            styles.card,
            task.done && styles.cardDone,
            pressed && styles.cardPressed,
          ]}
        >
          <View style={styles.cardTop}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: task.done }}
              onPress={() => onToggleDone(task.id)}
              hitSlop={6}
              style={({ pressed }) => [
                styles.checkButton,
                task.done && styles.checkButtonDone,
                pressed && styles.pressedLight,
              ]}
            >
              <Text style={[styles.checkMark, task.done && styles.checkMarkDone]}>
                {task.done ? '✓' : ''}
              </Text>
            </Pressable>

            <View style={styles.cardTextContainer}>
              <Text
                numberOfLines={1}
                style={[styles.cardTitle, task.done && styles.cardTitleDone]}
              >
                {task.title}
              </Text>
              <Text style={styles.cardMeta}>
                {task.dueDate} • {task.done ? 'Completed' : 'Open'}
              </Text>
            </View>

            <View style={[styles.badge, { backgroundColor: priorityStyle.bg }]}>
              <Text style={[styles.badgeText, { color: priorityStyle.text }]}>
                {task.priority}
              </Text>
            </View>
          </View>
        </Pressable>
      </ReanimatedSwipeable>
    </Animated.View>
  );
}

export default function TaskListScreen(): React.JSX.Element {
  const router = useRouter();
  const { tasks, deleteTask, toggleTaskDone } = useTasks();
  const [routeKind, setRouteKind] = useState<'home' | 'new' | { taskId: number } | 'not-found'>(() =>
    getWebRouteKind()
  );

  useEffect(() => {
    const resolved = getWebRouteKind();
    setRouteKind(resolved);

    if (Platform.OS !== 'web') {
      return;
    }

    const timer = setTimeout(() => {
      if (resolved === 'new') {
        router.replace('/new');
      } else if (typeof resolved === 'object' && 'taskId' in resolved) {
        router.replace(`/tasks/${resolved.taskId}`);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [router]);

  if (routeKind === 'not-found') {
    return (
      <View style={styles.notFoundContainer}>
        <Text style={styles.notFoundCode}>404</Text>
        <Text style={styles.notFoundTitle}>Page Not Found</Text>
        <Text style={styles.notFoundSubtitle}>
          The requested page does not exist on this site.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (Platform.OS === 'web' && typeof window !== 'undefined') {
              window.history.replaceState(null, '', '/iwamad-sis3-tasks/');
            }
            setRouteKind('home');
            router.replace('/');
          }}
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.pressedDark,
          ]}
        >
          <Text style={styles.addButtonText}>Back to My Tasks</Text>
        </Pressable>
      </View>
    );
  }

  const handleOpenTask = (id: number): void => {
    router.push(`/tasks/${id}`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.gestureHint}>
          Tip: Swipe left to delete, or long-press a task to toggle done.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/new')}
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.pressedDark,
          ]}
        >
          <Text style={styles.addButtonText}>+ New Task</Text>
        </Pressable>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[
          styles.listContent,
          tasks.length === 0 && styles.emptyListContent,
        ]}
        renderItem={({ item }) => (
          <TaskRow
            task={item}
            onOpen={handleOpenTask}
            onToggleDone={toggleTaskDone}
            onDelete={deleteTask}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap &ldquo;+ New Task&rdquo; to create your first task.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F5FB',
  },
  notFoundContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
    gap: 10,
  },
  notFoundCode: {
    fontSize: 44,
    fontWeight: '800',
    color: '#5B21B6',
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  notFoundSubtitle: {
    fontSize: 15,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 10,
  },
  topBar: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    gap: 10,
  },
  gestureHint: {
    fontSize: 13,
    color: '#4B5563',
  },
  addButton: {
    minHeight: 46,
    backgroundColor: '#5B21B6',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  addButtonText: {
    color: '#FACC15',
    fontSize: 16,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  rowWrapper: {
    marginBottom: 10,
    borderRadius: 14,
    overflow: 'hidden',
  },
  card: {
    minHeight: 64,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
  },
  cardDone: {
    backgroundColor: '#F3F4F6',
  },
  cardPressed: {
    backgroundColor: '#EDE9FE',
    borderColor: '#7C3AED',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#5B21B6',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkButtonDone: {
    backgroundColor: '#5B21B6',
    borderColor: '#5B21B6',
  },
  checkMark: {
    fontSize: 18,
    fontWeight: '700',
    color: '#5B21B6',
  },
  checkMarkDone: {
    color: '#FACC15',
  },
  cardTextContainer: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  cardTitleDone: {
    textDecorationLine: 'line-through',
    color: '#6B7280',
  },
  cardMeta: {
    fontSize: 13,
    color: '#6B7280',
  },
  badge: {
    minHeight: 28,
    paddingHorizontal: 10,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  swipeDeleteAction: {
    width: 92,
    minHeight: 64,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
  },
  swipeDeleteText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  emptyBox: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  pressedDark: {
    opacity: 0.82,
  },
  pressedLight: {
    opacity: 0.7,
  },
});
