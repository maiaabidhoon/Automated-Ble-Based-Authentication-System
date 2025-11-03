import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { useNotifications } from '../../contexts/NotificationsContext';
import { Swipeable } from 'react-native-gesture-handler';
import { useTheme } from '../../contexts/ThemeContext';
import { scale } from 'react-native-size-matters';
import { ArrowLeft, Trash2 } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { format, isValid, parseISO } from 'date-fns';

const { height, width } = Dimensions.get('window');

const Toolbar = () => {
    const { theme } = useTheme();
    const navigation = useNavigation();

    return (
        <View style={[styles.header, { backgroundColor: theme.colors.background }]}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <ArrowLeft size={28} color={theme.colors.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Notifications</Text>
            <View style={styles.headerSpacer} />
        </View>
    )
};

const NotificationsScreen = () => {
    const { notifications, deleteNotification } = useNotifications();
    const { theme } = useTheme();

    const renderRightActions = (id) => (
        <TouchableOpacity style={styles.swipeDeleteBtn} onPress={() => deleteNotification(id)}>
            <Trash2 size={30} color={theme.colors.red} />
        </TouchableOpacity>
    );

    const formatCreatedAt = (createdAt) => {
        if (!createdAt) return 'Just now';

        try {
            let dateObj;

            if (typeof createdAt === 'string') {
                if (createdAt.includes('T')) {
                    dateObj = parseISO(createdAt);
                } else if (!isNaN(createdAt)) {
                    dateObj = new Date(parseInt(createdAt));
                } else {
                    dateObj = new Date(createdAt);
                }
            } else if (createdAt instanceof Date) {
                dateObj = createdAt;
            } else if (typeof createdAt === 'number') {
                dateObj = new Date(createdAt);
            }

            if (!isValid(dateObj)) {
                return 'Invalid date';
            }

            const now = new Date();
            const diffInHours = (now - dateObj) / (1000 * 60 * 60);

            if (diffInHours < 1) {
                return 'Just now';
            } else if (diffInHours < 24) {
                return format(dateObj, 'hh:mm a');
            } else if (diffInHours < 7 * 24) {
                return format(dateObj, 'EEE, hh:mm a');
            } else {
                return format(dateObj, 'MMM dd, yyyy');
            }
        } catch (error) {
            console.log('❌ Date format error:', createdAt, error);
            return 'Unknown time';
        }
    };

    const renderItem = ({ item }) => {
        const formattedTime = formatCreatedAt(item.created_at);

        console.log('📅 Date Debug:', item.created_at, '→', formattedTime);

        return (
            <Swipeable renderRightActions={() => renderRightActions(item.id)}>
                <View style={[styles.notificationCard, { backgroundColor: theme.colors.background }]}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.title, { color: theme.colors.primary }]}>{item.title}</Text>
                        <Text style={[styles.body, { color: theme.colors.secondaryText }]}>{item.body}</Text>
                        <View style={styles.timeBottomRow}>
                            <View style={{ flex: 1 }} />
                            <Text style={[styles.time, { color: theme.colors.secondaryText }]}>{formattedTime}</Text>
                        </View>
                    </View>
                </View>
            </Swipeable>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.card }]}>
            <Toolbar />
            <View style={{ flex: 1, padding: 10 }}>
                {notifications.length === 0 ? (
                    <Text style={[styles.emptyText, { color: theme.colors.secondaryText }]}>
                        No notifications found.
                    </Text>
                ) : (
                    <FlatList
                        data={notifications.reverse()}
                        keyExtractor={item => item.id?.toString() || Math.random().toString()}
                        renderItem={renderItem}
                        contentContainerStyle={{ paddingBottom: 20 }}
                    />
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: scale(12),
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20
    },
    headerTitle: {
        fontSize: scale(14),
        fontWeight: '600',
        paddingStart: scale(15),
    },
    headerSpacer: {
        width: scale(60),
    },
    backButton: {
        padding: 4,
    },
    notificationCard: {
        alignItems: 'center',
        padding: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        borderRadius: 16,
        marginBottom: 10,
        overflow: 'hidden',
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    body: {
        fontSize: 14,
    },
    swipeDeleteBtn: {
        justifyContent: 'center',
        alignItems: 'center',
        width: '20%',
        height: '90%',
        // borderTopRightRadius: 20,
        // borderBottomRightRadius: 20
    },
    emptyText: {
        textAlign: 'center',
        fontSize: 15,
        marginTop: 40,
    },
    timeBottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
    },
    time: {
        fontSize: 12,
        textAlign: 'right',
    },
});

export default NotificationsScreen;