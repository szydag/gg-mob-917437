import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation, NativeStackNavigationProp } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import { RootStackParamList, TaskContext, Task } from '../navigation/AppNavigator';
import { SafeAreaView } from 'react-native-safe-area-context';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'home'>;

// --- Theme & Constants ---
const PRIMARY_COLOR = '#2563EB';
const SUCCESS_COLOR = '#10B981';
const SECONDARY_COLOR = '#F3F4F6';

// --- Components ---

// 1. Header Component
const Header: React.FC<{ title: string; color: string }> = ({ title, color }) => (
  <View style={[styles.headerContainer, { backgroundColor: color }]}>
    <Text style={styles.headerTitle}>{title}</Text>
  </View>
);

// 2. TaskListItem Component
const TaskListItem: React.FC<{ item: Task; onToggle: (id: string, isCompleted: boolean) => void }> = ({ item, onToggle }) => {
  const checkboxColor = item.isCompleted ? SUCCESS_COLOR : '#9CA3AF';

  return (
    <View style={styles.taskItem}>
      <TouchableOpacity 
        style={styles.taskItemCheckbox}
        onPress={() => onToggle(item.id, !item.isCompleted)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Icon 
            name={item.isCompleted ? 'check-circle' : 'circle'} 
            size={24} 
            color={checkboxColor} 
        />
      </TouchableOpacity>
      <Text style={[styles.taskItemText, item.isCompleted && styles.taskItemTextCompleted]}>
        {item.title}
      </Text>
    </View>
  );
};

// 3. FAB Component (Floating Action Button)
const FAB: React.FC<{ icon: string; color: string; action: () => void; position: 'bottom-right' }> = ({ icon, color, action }) => (
    <TouchableOpacity 
        style={[styles.fab, { backgroundColor: color }]}
        onPress={action}
    >
        <Icon name={icon} size={30} color="#FFFFFF" />
    </TouchableOpacity>
);

// 4. TaskList Component (Renders the list logic)
const TaskList: React.FC<{ tasks: Task[] }> = ({ tasks }) => {
    const context = useContext(TaskContext);

    if (!context) return null;

    const pendingTasks = tasks.filter(t => !t.isCompleted);
    const completedTasks = tasks.filter(t => t.isCompleted);
    const totalCount = tasks.length;

    return (
        <ScrollView contentContainerStyle={styles.taskListContent}>
            <Text style={styles.listTitle}>Bekleyen Görevler ({pendingTasks.length}/{totalCount})</Text>
            
            {pendingTasks.length === 0 && (
                <Text style={styles.emptyText}>Bekleyen göreviniz yok! İyi iş!</Text>
            )}

            {pendingTasks.map((item) => (
                <TaskListItem key={item.id} item={item} onToggle={context.toggleTaskCompletion} />
            ))}

            {completedTasks.length > 0 && (
                <>
                    <Text style={[styles.listTitle, { marginTop: 20, borderTopWidth: 1, paddingTop: 10, borderColor: SECONDARY_COLOR }]}>
                        Tamamlananlar ({completedTasks.length})
                    </Text>
                    {completedTasks.map((item) => (
                        <TaskListItem key={item.id} item={item} onToggle={context.toggleTaskCompletion} />
                    ))}
                </>
            )}
        </ScrollView>
    );
}

// --- Screen Definition ---

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const context = useContext(TaskContext);

  if (!context) {
    return <Text>Loading...</Text>; // Should not happen if context is provided
  }
  
  // Action handler for FAB (navigate('add_task'))
  const navigateToAddTask = () => {
    navigation.navigate('add_task');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PRIMARY_COLOR }} edges={['top']}>
      <View style={styles.container}>
        {/* Header */}
        <Header 
          title="gg Yapılacaklar" 
          color={PRIMARY_COLOR} 
        />
        
        {/* Task List (Mapped from props + state) */}
        <TaskList tasks={context.tasks} />

        {/* FAB */}
        <FAB 
          icon="plus"
          color={PRIMARY_COLOR}
          action={navigateToAddTask}
          position="bottom-right"
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerContainer: {
    padding: 15,
    paddingBottom: 20,
    backgroundColor: PRIMARY_COLOR,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 10,
  },
  taskListContent: {
    padding: 20,
    paddingBottom: 80, // Space for FAB
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 10,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SECONDARY_COLOR,
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  taskItemCheckbox: {
    marginRight: 10,
  },
  taskItemText: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
  },
  taskItemTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  fab: {
    position: 'absolute',
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    right: 20,
    bottom: 20,
    borderRadius: 30,
    elevation: 6,
    zIndex: 10,
  },
  emptyText: {
    color: '#6B7280',
    textAlign: 'center',
    padding: 15,
    backgroundColor: SECONDARY_COLOR,
    borderRadius: 8,
  }
});

export default HomeScreen;