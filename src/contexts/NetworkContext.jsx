import React, { createContext, useState, useContext, useEffect } from 'react';
import {
    Modal,
    View,
    Text,
    ActivityIndicator,
    Animated,
    Dimensions,
    StyleSheet
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { WifiOff } from 'lucide-react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const NetworkContext = createContext();

export const NetworkProvider = ({ children }) => {
    const [isConnected, setIsConnected] = useState(true);
    const [connectionType, setConnectionType] = useState('unknown');
    const [isInternetReachable, setIsInternetReachable] = useState(true);
    const [connectionDetails, setConnectionDetails] = useState(null);
    const [isFetching, setIsFetching] = useState(false);

    const [slideAnim] = useState(new Animated.Value(SCREEN_HEIGHT));
    const [fadeAnim] = useState(new Animated.Value(0));

    useEffect(() => {
        if (!isConnected) {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                })
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: SCREEN_HEIGHT,
                    duration: 300,
                    delay: 100,
                    useNativeDriver: true,
                })
            ]).start();
        }
    }, [isConnected, slideAnim, fadeAnim]);

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            setIsConnected(state.isConnected);
            setConnectionType(state.type);
            setIsInternetReachable(state.isInternetReachable);
            setConnectionDetails(state.details);
        });

        NetInfo.fetch().then(state => {
            setIsConnected(state.isConnected);
            setConnectionType(state.type);
            setIsInternetReachable(state.isInternetReachable);
            setConnectionDetails(state.details);
        });

        return () => unsubscribe();
    }, []);

    const checkNetworkStatus = async () => {
        try {
            setIsFetching(true);
            const state = await NetInfo.fetch();
            setIsConnected(state.isConnected);
            setConnectionType(state.type);
            setIsInternetReachable(state.isInternetReachable);
            setConnectionDetails(state.details);
            return state;
        } catch (error) {
            return null;
        } finally {
            setIsFetching(false);
        }
    };

    const getConnectionInfo = () => ({
        isConnected,
        connectionType,
        isInternetReachable,
        connectionDetails,
        onNetwork: isConnected && isInternetReachable
    });

    const value = {
        isConnected,
        connectionType,
        isInternetReachable,
        connectionDetails,
        onNetwork: isConnected && isInternetReachable,
        checkNetworkStatus,
        getConnectionInfo,
        setIsFetching
    };

    return (
        <NetworkContext.Provider value={value}>
            {children}

            {!isConnected && <Animated.View
                style={[
                    styles.noInternetContainer,
                    {
                        transform: [{ translateY: slideAnim }],
                        opacity: fadeAnim
                    }
                ]}
            >
                <View style={styles.noInternetBox}>
                    <WifiOff size={16} />
                    <Text style={styles.title}>No Internet Connection</Text>
                </View>
            </Animated.View>}

            <Modal
                transparent={true}
                visible={isFetching}
                animationType="fade"
            >
                <View style={styles.loadingOverlay}>
                    <View style={styles.loadingCard}>
                        <ActivityIndicator size="large" color="#FF6B6B" />
                        <Text style={styles.loadingText}>Checking Network...</Text>
                    </View>
                </View>
            </Modal>
        </NetworkContext.Provider>
    );
};

const styles = StyleSheet.create({
    noInternetContainer: {
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        backgroundColor: '#FF6B6B',
    },
    noInternetBox: {
        padding: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8
    },
    title: {
        fontSize: 12,
        fontWeight: '400',
        color: '#fff',
        textAlign: 'center',
    },
    loadingOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingCard: {
        backgroundColor: '#fff',
        padding: 30,
        borderRadius: 15,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
    loadingText: {
        marginTop: 15,
        fontSize: 16,
        color: '#666',
    },
});

export const useNetwork = () => {
    const context = useContext(NetworkContext);
    if (!context) {
        throw new Error('useNetwork must be used within a NetworkProvider');
    }
    return context;
};