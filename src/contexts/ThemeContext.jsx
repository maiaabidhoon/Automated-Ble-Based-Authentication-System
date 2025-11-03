import React, { createContext, useState, useEffect, useContext } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage'; // Import AsyncStorage for persistent storage

const lightTheme = {
    colors: {
        primary: '#007AFF',
        background: '#e6ecf8ff',
        text: '#222222',
        secondaryText: '#888888',
        card: '#FFFFFF',
        border: '#E1E1E1',
        muted: '#38383A',
        red: '#FF3B30',
        green: '#4CD964',
        success: '#4CD964',
        danger: '#FF3B30'
    }
};

const darkTheme = {
    colors: {
        primary: '#0A84FF',
        background: '#0F0F23',
        text: '#FFFFFF',
        secondaryText: '#ABABAB',
        card: '#151525ff',
        border: '#38383A',
        muted: '#38383A',
        red: '#FF3B30',
        green: '#4CD964',
        success: '#4CD964',
        danger: '#FF3B30'
    }
};

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const systemColorScheme = useColorScheme();
    const [themeMode, setThemeMode] = useState('system'); // Default to system
    const [theme, setTheme] = useState(lightTheme);

    // Load saved theme preference from AsyncStorage when the component mounts
    useEffect(() => {
        const loadThemePreference = async () => {
            try {
                const savedThemeMode = await AsyncStorage.getItem('themeMode');
                if (savedThemeMode) {
                    setThemeMode(savedThemeMode); // Set theme mode to saved preference
                }
            } catch (error) {
                console.error('Error loading theme preference:', error);
            }
        };
        loadThemePreference();
    }, []);

    // Update theme whenever themeMode or systemColorScheme changes
    useEffect(() => {
        updateTheme(themeMode);
    }, [themeMode, systemColorScheme]);

    const updateTheme = (mode) => {
        switch (mode) {
            case 'light':
                setTheme(lightTheme);
                break;
            case 'dark':
                setTheme(darkTheme);
                break;
            case 'system':
                setTheme(systemColorScheme === 'dark' ? darkTheme : lightTheme);
                break;
            default:
                setTheme(lightTheme);
        }
    };

    // Save theme preference to AsyncStorage whenever themeMode changes
    const toggleTheme = async (mode) => {
        try {
            setThemeMode(mode);
            await AsyncStorage.setItem('themeMode', mode); // Persist the theme mode
        } catch (error) {
            console.error('Error saving theme preference:', error);
        }
    };

    return (
        <ThemeContext.Provider value={{ theme, themeMode, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};