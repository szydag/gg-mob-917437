import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import AddTaskScreen from '../screens/AddTaskScreen';

// Define types
export interface Task {
    id: string;
    title: string;
    description?: string;
    isCompleted: boolean;
    createdAt: string;
}

export type RootStackParamList = {
  home: undefined;
  add_task: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const API_URL = 'http://10.0.2.2:3000/api/tasks'; // NOTE: Update this URL for your local network or use 'localhost' if running on web/iOS simulator.

export interface TaskContextType {
    tasks: Task[];
    fetchTasks: () => void;
    toggleTaskCompletion: (id: string, isCompleted: boolean) => void;
}

export const TaskContext = React.createContext<TaskContextType | undefined>(undefined);

const AppNavigator = () => {
  const [tasks, setTasks] = React.useState<Task[]>([]);

  const fetchTasks = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const toggleTaskCompletion = async (id: string, isCompleted: boolean) => {
    try {
      const response = await fetch(`${API_URL}/${id}/toggle`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isCompleted }),
      });

      if (response.ok) {
        // Update local state immediately
        setTasks(prevTasks =>
          prevTasks.map(task =>
            task.id === id ? { ...task, isCompleted: isCompleted } : task
          )
        );
      } else {
        console.error('Failed to toggle task');
      }
    } catch (error) {
      console.error("Error toggling task:", error);
    }
  };

  React.useEffect(() => {
    fetchTasks();
  }, []);

  const contextValue: TaskContextType = {
    tasks,
    fetchTasks,
    toggleTaskCompletion,
  };

  return (
    <NavigationContainer>
      <TaskContext.Provider value={contextValue}>
        <Stack.Navigator initialRouteName="home">
          <Stack.Screen
            name="home"
            component={HomeScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="add_task"
            component={AddTaskScreen}
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
      </TaskContext.Provider>
    </NavigationContainer>
  );
};

export default AppNavigator;