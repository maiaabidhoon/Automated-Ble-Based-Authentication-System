import { createContext, useState, useContext, useEffect, useCallback, useRef, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { APIs } from '../constants/apis';
import { ASYNC_STORAGE_KEYS } from '../constants/asyncStorageKeys';
import { useNetwork } from './NetworkContext';
import { io } from 'socket.io-client';
import { convertToIST, convertToISTDate } from '../utils/DateTimeConverter'
import { isSameISTDate } from '../utils/isSameISTDate';

const UserContext = createContext();

const UserProviderInternal = ({ children }) => {
    const [user, setUser] = useState(null);
    const [lectures, setLectures] = useState([]);
    const [todayLectures, setTodayLectures] = useState([]);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [token, setToken] = useState(null);
    const [networkError, setNetworkError] = useState(false);
    const [userId, setUserId] = useState(null);
    const { onNetwork } = useNetwork();
    const socketRef = useRef(null);
    const [allStudents, setAllStudents] = useState([]);

    const fetchScheduledLectures = useCallback(async (authToken, userIdParam) => {
        if (!isAuthenticated) {
            return;
        }

        try {
            const response = await axios.get(`${APIs.BASE_URL}/api/teacher/getScheduledLectures/${userIdParam}`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json',
                },
                timeout: 10000,
            });

            // console.log(response);

            if (response.status === 200) {
                const newLectures = response.data.lectures || [];
                const newSessions = response.data.sessions || [];
                const attendanceData = response.data.attendance || [];

                const mergedMap = new Map();

                newLectures.forEach(lecture => {
                    mergedMap.set(lecture.lectureId, { ...lecture, session: {}, students: [] });
                });

                newSessions.forEach(session => {
                    const lectureId = session.lectureId;
                    if (mergedMap.has(lectureId)) {
                        mergedMap.set(lectureId, {
                            ...mergedMap.get(lectureId),
                            session: { ...session }
                        });
                    }
                });

                attendanceData.forEach(student => {
                    const { lectureId } = student;
                    if (mergedMap.has(lectureId)) {
                        const lecture = mergedMap.get(lectureId);
                        lecture.students.push(student);
                    }
                });

                const mergedLectures = Array.from(mergedMap.values());

                const today = new Date().toISOString();
                const todayLectureFilter = mergedLectures.filter(lecture =>
                    isSameISTDate(lecture.lectureDate, today)
                );

                setLectures(mergedLectures);
                setTodayLectures(todayLectureFilter);

                // console.log('Merged Lectures:', mergedLectures);
                // console.log('Today\'s lectures:', todayLectureFilter);
            } else {
                setLectures([]);
                setTodayLectures([]);
                throw new Error(`Failed to fetch lectures: ${response}`);
            }
        } catch (error) {
            setLectures([]);
            setTodayLectures([]);
            // console.error('Error fetching lectures:', error);
        }
    }, [isAuthenticated]);

    const fetchUserData = useCallback(async (authToken, userIdParam) => {
        if (!authToken) {
            // console.log('🔐 Token expired - logging out');
            await logout();
            return;
        }

        try {
            setIsLoading(true);
            setNetworkError(false);

            if (!onNetwork) {
                // console.log('Offline: Cannot fetch user data');
                setNetworkError(true);
                setIsLoading(false);
                return;
            }

            const response = await axios.get(`${APIs.BASE_URL}/api/teacher/getUserByUserId/${userIdParam}`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json',
                },
                timeout: 10000,
            });

            // console.log('✅ User data fetched:', response.data);

            if (response.status === 200) {
                const userData = response.data.teacher;
                setUser(userData);
                setIsAuthenticated(true);
                setToken(authToken);
                setUserId(userIdParam);
                setNetworkError(false);
            } else {
                throw new Error('Failed to fetch user data');
            }
        } catch (error) {
            // console.log('❌ Fetch user data error:', error.response?.data || error.message);
            if (!error.response) {
                setNetworkError(true);
            } else if ([401, 403].includes(error.response.status)) {
                // console.log('🔐 Authentication error - logging out');
                await logout();
            } else {
                setNetworkError(true);
            }
        } finally {
            setIsLoading(false);
        }
    }, [onNetwork]);

    const fetchAllStudents = useCallback(async () => {

        try {

            const response = await axios.get(`${APIs.BASE_URL}/api/user/getAllStudents`, {
                headers: {
                    // 'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json',
                },
                timeout: 10000,
            });


            if (response.data.success && response.data.resultCode === 'USR_GTA_200_SUC') {
                const students = response.data.students || [];
                console.log(response.data);

                setAllStudents(students);
            }

        } catch (err) {
            console.log(err);
        }

    }, []);

    const reconnectSocket = useCallback(() => {
        // If socket is connected or userId is not available, do nothing
        if (socketRef.current?.connected || !userId) {
            return;
        }

        // Initialize new socket connection
        const newSocket = io(APIs.BASE_URL, {
            query: { userId: userId },
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
            timeout: 20000,
        });

        socketRef.current = newSocket;

        newSocket.on('connect', () => {
            // console.log('✅ Socket.IO connected/reconnected:', newSocket);
            newSocket.emit('init_socket', { userId: userId });
            // console.log('🚀 EMITTED: init_socket:', userId);

            // COURSES.forEach(course => {
            //     if (course?.courseId) {
            //         newSocket.emit('join_course', { courseId: course.courseId });
            //         console.log(`Joined course room: ${course.courseId}`);
            //     }
            // })

            // console.log(todayLectures.length);

            todayLectures.forEach(lec => {
                if (todayLectures.length > 0) {
                    newSocket.emit('join_lecture_attendance', { lectureId: lec.lectureId });
                    console.log(`Joined Letures room: ${lec.lectureId}`);
                }
            });

            newSocket.emit('user_online', {
                userId: userId,
                timestamp: new Date().toISOString(),
            });
        });

        newSocket.on('attendance_update', async (data) => {
            console.log('Attendance Data', data);
            await fetchScheduledLectures(token, userId);
            await fetchAllStudents();
        });

        newSocket.on('connect_error', (error) => {
            // console.log('❌ Socket.IO connection error:', error.message);
        });

        newSocket.on('disconnect', (reason) => {
            // console.log('🔌 Socket.IO disconnected:', reason);
            if (reason !== 'io client disconnect' && userId) {
                newSocket.emit('user_offline', {
                    userId: userId,
                    timestamp: new Date().toISOString(),
                });
            }
        });
    }, [fetchAllStudents, fetchScheduledLectures, todayLectures, token, userId]);

    useEffect(() => {
        if (!isAuthenticated || !userId) {
            return;
        }

        reconnectSocket();

        return () => {
            if (socketRef.current && userId) {
                socketRef.current.emit('user_offline', {
                    userId: userId,
                    timestamp: new Date().toISOString(),
                });
                socketRef.current.disconnect();
                // console.log('🔥 EMITTED: User Offline (Cleanup):', userId);
                socketRef.current = null;
            }
        };
    }, [isAuthenticated, userId, reconnectSocket]);

    useEffect(() => {
        if (!user?.isOnline || !isAuthenticated || !userId) {
            return;
        }

        const checkSocketInterval = setInterval(() => {
            if (!socketRef.current?.connected && onNetwork) {
                // console.log('🔄 Attempting to reconnect socket...');
                reconnectSocket();
            }
        }, 5000); // Check every 5 seconds

        return () => {
            clearInterval(checkSocketInterval);
        };
    }, [user?.isOnline, isAuthenticated, userId, onNetwork, reconnectSocket]);

    useEffect(() => {
        const socket = socketRef.current;
        if (!socket) return;

        const handleUserOnline = (data) => {
            // console.log('👤 Someone came online:', data.userName);
        };

        const handleUserOffline = (data) => {
            // console.log('👤 Someone went offline:', data.userId);
        };

        socket.on('user_online_broadcast', handleUserOnline);
        socket.on('user_offline_broadcast', handleUserOffline);

        return () => {
            socket.off('user_online_broadcast', handleUserOnline);
            socket.off('user_offline_broadcast', handleUserOffline);
        };
    }, [fetchScheduledLectures, token, userId]);

    useEffect(() => {
        const initializeAuth = async () => {
            try {
                setIsLoading(true);
                const [storedToken, storedUserId] = await Promise.all([
                    AsyncStorage.getItem(ASYNC_STORAGE_KEYS.USER_TOKEN),
                    AsyncStorage.getItem(ASYNC_STORAGE_KEYS.USER_ID)
                ]);

                if (storedToken && storedUserId) {
                    setToken(storedToken);
                    setUserId(storedUserId);
                } else {
                    setIsLoading(false);
                }
            } catch (error) {
                // console.log('❌ Initialize auth error:', error.message);
                setIsLoading(false);
            }
        };

        initializeAuth();
    }, []);

    useEffect(() => {
        if (token && userId && onNetwork) {
            // console.log('🔄 Token or UserId changed, fetching user data...');
            fetchUserData(token, userId);
            fetchScheduledLectures(token, userId);
            fetchAllStudents();
        }
    }, [token, userId, onNetwork, fetchUserData, fetchScheduledLectures, fetchAllStudents]);

    const logout = useCallback(async () => {
        try {
            if (socketRef.current && user?.userId) {
                socketRef.current.emit('user_offline', {
                    userId: user.userId,
                    timestamp: new Date().toISOString()
                });
                // console.log('🔥 EMITTED: User Offline (Logout):', user.userId);
                socketRef.current.disconnect();
                socketRef.current = null;
            }

            await AsyncStorage.multiRemove([
                ASYNC_STORAGE_KEYS.USER_TOKEN,
                ASYNC_STORAGE_KEYS.USER_ID,
                ASYNC_STORAGE_KEYS.USER_EMAIL
            ]);

            setUser(null);
            setIsAuthenticated(false);
            setToken(null);
            setUserId(null);
            setNetworkError(false);
        } catch (error) {
            // console.log('❌ Logout error:', error.message);
        }
    }, [user?.userId]);

    const retryFetchUserData = useCallback(async () => {
        if (token && userId && onNetwork) {
            if (user?.isOnline) {
                reconnectSocket();
            }

            // Fetch user data and lectures
            await fetchUserData(token, userId);
            await fetchScheduledLectures(token, userId);
        }
    }, [token, userId, onNetwork, user?.isOnline, fetchUserData, fetchScheduledLectures, reconnectSocket]);

    const value = useMemo(() => ({
        user,
        isAuthenticated,
        setToken,
        setIsAuthenticated,
        setUserId,
        isLoading,
        token,
        networkError,
        userId,
        lectures,
        allStudents,
        todayLectures,
        logout,
        retryFetchUserData,
        socket: socketRef.current
    }), [user, isAuthenticated, isLoading, token, networkError, userId, lectures, allStudents, todayLectures, logout, retryFetchUserData]);

    return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const UserProvider = ({ children }) => <UserProviderInternal>{children}</UserProviderInternal>;

export const useUser = () => {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};