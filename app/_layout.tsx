import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { TasksProvider } from '../src/context/TasksContext';

export default function RootLayout(): React.JSX.Element {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <TasksProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: '#FFFFFF' },
            headerTintColor: '#1E1B4B',
            headerTitleStyle: { fontWeight: '700' },
            contentStyle: { backgroundColor: '#F6F5FB' },
          }}
        >
          <Stack.Screen
            name="index"
            options={{
              title: 'My Tasks',
            }}
          />
          <Stack.Screen
            name="new"
            options={{
              title: 'New Task',
              presentation: 'modal',
              animation: 'slide_from_bottom',
            }}
          />
          <Stack.Screen
            name="tasks/[id]"
            options={{
              title: 'Task Details',
            }}
          />
          <Stack.Screen
            name="+not-found"
            options={{
              title: 'Page Not Found',
            }}
          />
        </Stack>
      </TasksProvider>
    </GestureHandlerRootView>
  );
}
