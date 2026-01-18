import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useNavigation, NativeStackNavigationProp } from '@react-navigation/native';
import { RootStackParamList, TaskContext, API_URL } from '../navigation/AppNavigator';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Feather';

type AddTaskScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'add_task'>;

// --- Theme & Constants ---
const PRIMARY_COLOR = '#2563EB';
const SECONDARY_COLOR = '#F3F4F6';

// --- Reusable Components ---

// 1. Header Component (with Back Button)
const Header: React.FC<{ title: string; color: string; showBackButton: boolean; onBackPress: () => void }> = ({ title, color, showBackButton, onBackPress }) => (
    <View style={[headerStyles.container, { backgroundColor: color }]}>
        {showBackButton && (
            <TouchableOpacity style={headerStyles.backButton} onPress={onBackPress}>
                <Icon name="arrow-left" size={24} color="#FFFFFF" />
            </TouchableOpacity>
        )}
        <Text style={headerStyles.title}>{title}</Text>
    </View>
);

const headerStyles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        paddingBottom: 20,
        minHeight: 60,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    backButton: {
        position: 'absolute',
        left: 15,
        padding: 5,
        zIndex: 1,
    }
});


// 2. Input Component
const Input: React.FC<{ label: string; placeholder: string; value: string; onChangeText: (text: string) => void }> = ({ label, placeholder, value, onChangeText }) => (
    <View style={formStyles.controlGroup}>
        <Text style={formStyles.label}>{label}</Text>
        <TextInput
            style={formStyles.input}
            placeholder={placeholder}
            placeholderTextColor="#9CA3AF"
            value={value}
            onChangeText={onChangeText}
        />
    </View>
);

// 3. Textarea Component (Reusing Input styling but making it multi-line)
const TextArea: React.FC<{ label: string; placeholder: string; value: string; onChangeText: (text: string) => void }> = ({ label, placeholder, value, onChangeText }) => (
    <View style={formStyles.controlGroup}>
        <Text style={formStyles.label}>{label}</Text>
        <TextInput
            style={[formStyles.input, formStyles.textArea]}
            placeholder={placeholder}
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            value={value}
            onChangeText={onChangeText}
        />
    </View>
);

// 4. Button Component
const Button: React.FC<{ label: string; color: string; fullWidth: boolean; marginTop: number; onPress: () => void }> = ({ label, color, fullWidth, marginTop, onPress }) => (
    <TouchableOpacity
        style={[formStyles.button, { backgroundColor: color, marginTop: marginTop }, fullWidth && formStyles.fullWidthButton]}
        onPress={onPress}
    >
        <Text style={formStyles.buttonText}>{label}</Text>
    </TouchableOpacity>
);

const formStyles = StyleSheet.create({
    controlGroup: {
        marginBottom: 15,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: SECONDARY_COLOR,
        backgroundColor: '#FFFFFF',
        borderRadius: 6,
        padding: 12,
        fontSize: 16,
        color: '#1F2937',
    },
    textArea: {
        height: 100,
    },
    button: {
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fullWidthButton: {
        width: '100%',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    }
});


// --- Screen Definition ---

const AddTaskScreen: React.FC = () => {
    const navigation = useNavigation<AddTaskScreenNavigationProp>();
    const context = useContext(TaskContext);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const handleSaveTask = async () => {
        if (!title.trim()) {
            Alert.alert("Hata", "Başlık alanı zorunludur.");
            return;
        }

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ title, description }),
            });

            if (response.ok) {
                // Refresh tasks in Home Screen and navigate back
                if (context) {
                    context.fetchTasks();
                }
                navigation.goBack();
            } else {
                Alert.alert("Hata", "Görev kaydedilirken bir sorun oluştu.");
            }
        } catch (error) {
            console.error("Save error:", error);
            Alert.alert("Hata", "Sunucuya bağlanılamadı. API'nin çalıştığından emin olun.");
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: PRIMARY_COLOR }} edges={['top']}>
            <View style={styles.container}>
                {/* Header */}
                <Header 
                    title="Yeni Görev Ekle" 
                    color={PRIMARY_COLOR} 
                    showBackButton={true}
                    onBackPress={navigation.goBack}
                />
                
                <ScrollView contentContainerStyle={styles.formContainer} keyboardShouldPersistTaps="handled">
                    {/* Input: Başlık */}
                    <Input
                        label="Başlık"
                        placeholder="Görevin kısa adı"
                        value={title}
                        onChangeText={setTitle}
                    />
                    
                    {/* Textarea: Açıklama */}
                    <TextArea
                        label="Açıklama"
                        placeholder="Detaylı açıklama ve notlar"
                        value={description}
                        onChangeText={setDescription}
                    />

                    {/* Button: Kaydet */}
                    <Button
                        label="Kaydet"
                        color={PRIMARY_COLOR}
                        fullWidth={true}
                        marginTop={20}
                        onPress={handleSaveTask}
                    />
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    formContainer: {
        padding: 20,
    }
});

export default AddTaskScreen;}