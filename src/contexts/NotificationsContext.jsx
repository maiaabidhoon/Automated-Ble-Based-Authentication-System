import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { ASYNC_STORAGE_KEYS } from '../constants/asyncStorageKeys'

const NotificationsContext = createContext();

const NotificationsProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    const fetchNotifications = async () => {
        try {
            const stored = await AsyncStorage.getItem(ASYNC_STORAGE_KEYS.NOTIFICATION_LIST);
            if (stored) {
                setNotifications(JSON.parse(stored));
            } else {
                setNotifications([]);
            }
        } catch (err) {
            console.log(err);
        }
    };

    const addNotification = async (notification) => {
        try {
            const updated = [...notifications, notification];
            setNotifications(updated);
            await AsyncStorage.setItem(ASYNC_STORAGE_KEYS.NOTIFICATION_LIST, JSON.stringify(updated));
        } catch (err) {
            console.log(err);
        }
    };


    const deleteNotification = async (id) => {
        try {
            const updated = notifications.filter(n => n.id !== id);
            setNotifications(updated);
            await AsyncStorage.setItem(ASYNC_STORAGE_KEYS.NOTIFICATION_LIST, JSON.stringify(updated));
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const value = {
        notifications,
        addNotification,
        deleteNotification,
        fetchNotifications,
    };

    return (
        <NotificationsContext.Provider value={value}>
            {children}
        </NotificationsContext.Provider>
    );
};

const useNotifications = () => useContext(NotificationsContext);

export { NotificationsProvider, useNotifications };
