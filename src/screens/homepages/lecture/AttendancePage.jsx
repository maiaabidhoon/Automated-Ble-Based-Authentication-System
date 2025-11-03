// Sender Page

import { StyleSheet, Text, View, Platform, ActivityIndicator, TouchableOpacity, ScrollView, Alert, RefreshControl } from 'react-native';
import React, { useEffect, useState } from 'react';
import BleAdvertise from 'react-native-ble-advertise';
import { PermissionsAndroid } from 'react-native';
import { useUser } from '../../../contexts/UserContext';
import { useTheme } from '../../../contexts/ThemeContext';
import { useNavigation, useRoute } from '@react-navigation/native';
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';
import { ArrowLeft, LucideRefreshCcw, UserCircle2 } from 'lucide-react-native';
import LottieView from 'lottie-react-native';
import { APIs } from '../../../constants/apis';
import { NAVIGATION_ROUTES } from '../../../constants/navigationRoutes';
import { isSameISTDate } from '../../../utils/isSameISTDate';

const RenderLecture = ({ lecture, socket }) => {
    const { theme } = useTheme();
    const lectureDate = lecture.lectureDate ? new Date(lecture.lectureDate) : null;
    const startTime = lecture.startTime ? new Date(lecture.startTime) : null;
    const endTime = lecture.endTime ? new Date(lecture.endTime) : null;
    const isToday = new Date(lecture.lectureDate).toDateString() === new Date().toDateString();

    const formattedDate = lectureDate instanceof Date && !isNaN(lectureDate)
        ? lectureDate.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        })
        : 'N/A';

    const formattedStartTime = startTime instanceof Date && !isNaN(startTime)
        ? startTime.toLocaleTimeString('en-IN', {
            hour: 'numeric',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
        })
        : 'N/A';

    const formattedEndTime = endTime instanceof Date && !isNaN(endTime)
        ? endTime.toLocaleTimeString('en-IN', {
            hour: 'numeric',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
        })
        : 'N/A';

    return (
        <View style={[styles.lectureCard, { backgroundColor: theme.colors.card, borderColor: socket.connected && theme.colors.success }]}>
            <View style={styles.itemRows}>
                <Text style={[styles.lectureDetail, { color: theme.colors.text + '80' }]}>
                    Department: {lecture.departmentId || 'Not Found'}
                </Text>
                <Text style={[styles.lectureDetail, { color: theme.colors.text + '80' }]}>
                    Course: {lecture.courseId}
                </Text>
            </View>
            <View style={styles.itemRows}>
                <Text style={[styles.lectureDetail, { color: theme.colors.text + '80' }]}>
                    Subject: {lecture.subjectId}
                </Text>
                <Text style={[styles.lectureDetail, { color: theme.colors.text + '80' }]}>
                    Semester: {lecture.semesterId}
                </Text>
            </View>
            <View style={styles.itemRows}>
                <Text style={[styles.lectureDetail, { color: theme.colors.text + '80' }]}>
                    Room: {lecture.roomNumber}
                </Text>
                <Text style={[styles.lectureDetail, { color: theme.colors.text + '80' }]}>
                    Date: {formattedDate}
                </Text>
            </View>
            <View style={styles.itemRows}>
                <Text style={[styles.lectureDetail, { color: theme.colors.text + '80' }]}>
                    Time: {formattedStartTime} - {formattedEndTime}
                </Text>
                <Text style={[styles.lectureDetail, { color: theme.colors.text + '80' }]}>
                    Complete: {lecture.isCompleted ? 'True' : 'False'}
                </Text>
            </View>
        </View>
    );
};

const GenerateSession = ({ lecture, isReadyToStartAdvertisment, isLectureNotStarted, isLectureEnded }) => {
    const { theme } = useTheme();
    const { user, socket, retryFetchUserData } = useUser();
    const navigation = useNavigation();
    const [isLoading, setIsLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [currentStep, setCurrentStep] = useState('');


    const startSession = async () => {
        if (!socket.connected || !socket) {
            await retryFetchUserData();
        }

        setIsLoading(true);

        try {

            const response = await fetch(`${APIs.BASE_URL}/api/generate_session`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    lectureId: lecture.lectureId,
                    teacherId: user.userId,
                    courseId: lecture.courseId,
                    subjectId: lecture.subjectId
                }),
            });

            const data = await response.json();
            if (!data.success && data.resultCode === "LCT_SCH_400_LTE") {
                Alert.alert('Lecture End');
            }
            if (!data.success && data.resultCode === "LCT_SCH_400_LTS") {
                Alert.alert('Lecture Not Started');
            }

            if (!response.ok) {
                throw new Error(response);
            }

            await retryFetchUserData();
            setTimeout(() => {
                setIsLoading(false);
                setProgress(0);
                setCurrentStep('');
            }, 1000);
        } catch (error) {
            console.log('Error:', error.response);
            setIsLoading(false);
            setProgress(0);
            setCurrentStep('');
        }
    };

    return (
        <View>
            {isReadyToStartAdvertisment ? <View>
                {Object.keys(lecture.session).length === 0 ? (
                    <View>
                        {!isLoading ? <TouchableOpacity
                            style={[styles.sessionGenerateButton, { backgroundColor: theme.colors.success }]}
                            onPress={startSession}
                        >
                            <Text style={{ color: 'white' }}>Generate Session</Text>
                        </TouchableOpacity> : <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
                            <LottieView
                                autoPlay
                                loop
                                style={{ width: 'auto', height: 300, aspectRatio: '1/1' }}
                                source={require('../../../assets/lottie/loading.json')}
                            />
                        </View>}
                    </View>
                ) : <View>
                    <View style={styles.otpCard}>
                        <Text style={styles.otpLabel}>Share this OTP with students:</Text>
                        <Text style={styles.otpText}>{lecture.session.otp}</Text>
                        <Text style={styles.instruction}>Students: Keep Bluetooth ON</Text>
                        {/* <TouchableOpacity
                            style={styles.secondaryButton}
                        >
                            <Text style={[styles.buttonText]}>End Session</Text>
                        </TouchableOpacity> */}
                    </View>
                </View>}
            </View> : <View>
                {isLectureNotStarted && (
                    <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
                        <LottieView
                            autoPlay
                            loop
                            style={{ width: 'auto', height: 200, aspectRatio: '1/1' }}
                            source={require('../../../assets/lottie/comingSoon.json')}
                        />
                    </View>
                )}
                {isLectureEnded && (
                    <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
                        <LottieView
                            autoPlay
                            loop
                            style={{ width: 'auto', height: 200, aspectRatio: '1/1' }}
                            source={require('../../../assets/lottie/TimeUp.json')}
                        />
                        <TouchableOpacity
                            onPress={() => navigation.navigate(NAVIGATION_ROUTES.ATTENDANCE_STUDENTS_SCREEN, { lectureId: lecture.lectureId })}
                            style={styles.secondaryButton}
                        >
                            <Text style={[styles.buttonText, { color: theme.colors.text }]}>Show Attendances</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>}
        </View>
    );
}

const AttendancePage = () => {
    const { user, socket, todayLectures, retryFetchUserData } = useUser();
    const { theme } = useTheme();
    const route = useRoute();
    const { lectureId } = route.params;
    const navigation = useNavigation();
    const [status, setStatus] = useState('Click to Start');
    const [isAdvertising, setIsAdvertising] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [isReadyToStartAdvertisment, setIsReadyToStartAdvertisment] = useState(false);
    const [isLectureNotStarted, setIsLectureNotStarted] = useState(false);
    const [isLectureEnded, setIsLectureEnded] = useState(false);

    const onRefresh = async () => {
        setRefreshing(true);
        try {
            await retryFetchUserData();
        } finally {
            setRefreshing(false);
        }
    };

    const lectureDetails = todayLectures.find(lec => lec?.lectureId === lectureId);
    useEffect(() => {
        if (!lectureDetails?.startTime) return;

        const checkTime = () => {
            const now = new Date();
            const lectureStart = new Date(lectureDetails.startTime);
            const lectureEnd = new Date(lectureDetails.endTime);
            setIsReadyToStartAdvertisment(now >= lectureStart && now < lectureEnd);
        };
        checkTime();
        const interval = setInterval(checkTime, 30 * 1000);
        return () => clearInterval(interval);
    }, [lectureDetails]);

    useEffect(() => {
        if (!lectureDetails?.startTime) return;

        const checkTime = () => {
            const now = new Date();
            const lectureStart = new Date(lectureDetails.startTime);
            setIsLectureNotStarted(now < lectureStart);
        };
        checkTime();
        const interval = setInterval(checkTime, 30 * 1000);
        return () => clearInterval(interval);
    }, [lectureDetails]);

    useEffect(() => {
        if (!lectureDetails?.startTime) return;

        const checkTime = () => {
            const now = new Date();
            const lectureEnd = new Date(lectureDetails.endTime);
            setIsLectureEnded(now > lectureEnd);
        };
        checkTime();
        const interval = setInterval(checkTime, 30 * 1000);
        return () => clearInterval(interval);
    }, [lectureDetails]);

    const requestPermissions = async () => {
        if (Platform.OS !== 'android') return true;
        const perms = [
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        ];
        const results = await PermissionsAndroid.requestMultiple(perms);
        const granted = Object.values(results).every(result => result === 'granted');
        if (!granted) {
            setStatus('Permissions denied. Please enable Bluetooth and location permissions.');
            console.error('Permissions denied:', results);
            return false;
        }
        return true;
    };

    const startAdvertising = async () => {
        try {
            if (!(await requestPermissions())) return;

            const key = lectureId;
            let hash = 0;
            for (let i = 0; i < key.length; i++) {
                hash = (hash << 5) - hash + key.charCodeAt(i);
                hash = hash & 0xFFFF;
            }
            const major = (hash >> 8) & 0xFF;
            const minor = hash & 0xFF;
            console.log('Key:', key, 'Major:', major, 'Minor:', minor);

            const uuid = lectureDetails.uuid;

            if (Platform.OS === 'android') {
                await BleAdvertise.setCompanyId(0x00E0);
            } else {
                await BleAdvertise.setCompanyId(0x004C);
            }

            const success = await BleAdvertise.broadcast(uuid, major, minor);
            if (success) {
                setStatus(`Advertising key: ${key}`);
                setIsAdvertising(true);
                // console.log('Advertising started: UUID:', uuid, 'Major:', major, 'Minor:', minor);
            } else {
                throw new Error('Broadcast failed');
            }
        } catch (error) {
            console.error('Advertising error:', error);
            setStatus(`Error: ${error.message}`);
        }
    };

    const stopAdvertising = async () => {
        try {
            const success = await BleAdvertise.stopBroadcast();
            if (success) {
                setStatus('Advertising stopped');
                setIsAdvertising(false);
                console.log('Advertising stopped');
            } else {
                throw new Error('Stop broadcast failed');
            }
        } catch (error) {
            console.error('Stop error:', error);
            setStatus(`Error: ${error.message}`);
        }
    };

    //     startAdvertising();
    useEffect(() => {
        return () => {
            if (isAdvertising) stopAdvertising();
        };
    }, [isAdvertising]);

    const cardShadow = Platform.select({
        ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: verticalScale(2) },
            shadowOpacity: 0.1,
            shadowRadius: moderateScale(4),
        },
        android: {
            elevation: moderateScale(2),
        },
    });

    return (
        <ScrollView refreshControl={
            <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[theme.colors.primary]}
                tintColor={theme.colors.primary}
            />
        } style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={[styles.header, cardShadow, { backgroundColor: theme.colors.background }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft size={22} color={theme.colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Attendance</Text>
                <View style={styles.actionBox}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate(NAVIGATION_ROUTES.ATTENDANCE_STUDENTS_SCREEN, { lectureId })}
                        style={styles.actionButtonUser}
                    >
                        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>{lectureDetails.students.length}</Text>
                        <UserCircle2 />
                    </TouchableOpacity>
                </View>
            </View>
            <View style={styles.content}>
                <RenderLecture lecture={lectureDetails} socket={socket} />
                <GenerateSession lecture={lectureDetails} isLectureNotStarted={isLectureNotStarted} isLectureEnded={isLectureEnded} isReadyToStartAdvertisment={isReadyToStartAdvertisment} />
                {isReadyToStartAdvertisment &&
                    <View>
                        {/* <Text style={styles.statusText}>{status}</Text> */}
                        <View style={styles.lottie}>
                            {isAdvertising && <LottieView
                                source={require('../../../assets/lottie/bluetooth.json')}
                                autoPlay
                                loop
                                style={{ width: 'auto', height: 200, aspectRatio: '1/1' }}
                            />}
                        </View>
                        {Object.entries(lectureDetails.session).length > 0 && <TouchableOpacity
                            style={[styles.button, isAdvertising && styles.stopButton]}
                            onPress={isAdvertising ? stopAdvertising : startAdvertising}
                        >
                            <Text style={styles.buttonText}>{isAdvertising ? 'Stop Advertising' : 'Start Advertising'}</Text>
                        </TouchableOpacity>}
                    </View>}
            </View>
        </ScrollView>
    );
};

export default AttendancePage;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: scale(10),
        paddingVertical: scale(10),
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
    },
    content: {
        flex: 1,
        padding: 12
    },
    backButton: {
        justifyContent: 'center',
        alignItems: 'center',
        width: 44,
        height: 44,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
    },
    actionBox: {
        flexDirection: 'row',
    },
    actionButtonUser: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },
    lectureCard: {
        padding: 10,
        borderRadius: 10,
        borderWidth: 2,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    itemRows: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    lectureTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 10,
    },
    lectureDetail: {
        fontSize: 14,
        marginBottom: 5,
    },
    statusText: {
        fontSize: 18,
        textAlign: 'center',
        marginVertical: 20,
    },
    button: {
        backgroundColor: '#007AFF',
        padding: 15,
        borderRadius: 8,
        marginVertical: 10
    },
    stopButton: {
        backgroundColor: '#FF3B30',
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        textAlign: 'center'
    },
    sessionGenerateButton: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 10,
        borderRadius: 4,
    },
    otpCard: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        marginBottom: 20,
        alignItems: 'center',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    otpLabel: {
        fontSize: 16,
        color: '#666',
        marginBottom: 10,
        textAlign: 'center',
    },
    otpText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#2196F3',
        marginBottom: 10,
    },
    instruction: {
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
        marginTop: 10,
    },
    primaryButton: {
        backgroundColor: '#2196F3',
    },
    secondaryButton: {
        flex: 1,
        marginTop: 10,
        padding: 12,
        width: '100%',
        alignSelf: 'center',
        borderRadius: 10,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    progressContainer: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        marginBottom: 20,
        alignItems: 'center',
        elevation: 2,
    },
    progressText: {
        fontSize: 16,
        color: '#333',
        marginBottom: 10,
        textAlign: 'center',
    },
    progressBarContainer: {
        width: '100%',
        height: 8,
        borderRadius: 4,
        backgroundColor: '#e0e0e0',
        overflow: 'hidden',
        marginBottom: 10,
    },
    progressBarBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: '#e0e0e0',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#4CAF50',
        borderRadius: 4,
    },
    spinner: {
        marginTop: 10,
    },
    lottie: {
        alignItems: 'center',
    },
    card: {
        alignItems: 'center',
        padding: scale(15),
        borderRadius: moderateScale(12),
        ...Platform.select({
            android: { elevation: 2 },
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
            },
        }),
    },
    topic: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 6,
    },
    message: {
        fontSize: 15,
        lineHeight: 22,
    },
});