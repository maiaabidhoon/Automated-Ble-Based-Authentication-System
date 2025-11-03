import { StyleSheet, Text, View, FlatList, TouchableOpacity, Platform, RefreshControl, Dimensions, ScrollView } from 'react-native';
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useTheme } from '../../../contexts/ThemeContext';
import { ArrowLeft, CalendarSearch, LucideRefreshCw, PlusCircle, Trash2 } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { moderateScale, verticalScale, scale } from 'react-native-size-matters';
import { NAVIGATION_ROUTES } from '../../../constants/navigationRoutes';
import { useUser } from '../../../contexts/UserContext';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNetwork } from '../../../contexts/NetworkContext';
import Skeleton from '../../../utils/Skeleton';
import { COURSES, DEPARTMENTS, SEMESTERS, SUBJECTS } from '../../../constants/lectureConstants';

const { height, width } = Dimensions.get('window');

const RenderLecture = ({ item, index }) => {
    const navigation = useNavigation();
    const { theme } = useTheme();
    const { isConnected } = useNetwork();
    const lectureDate = item.lectureDate ? new Date(item.lectureDate) : null;
    const startTime = item.startTime ? new Date(item.startTime) : null;
    const endTime = item.endTime ? new Date(item.endTime) : null;
    const isToday = new Date(item.lectureDate).toDateString() === new Date().toDateString();
    const [endTimePassed, setEndTimePassed] = useState(false);

    const courseName = COURSES.find(cou => cou.courseId === item.courseId).value;
    const departmentName = DEPARTMENTS.find(dep => dep.departmentId === item.departmentId).label;
    const subjectName = SUBJECTS.find(sub => sub.subjectId === item.subjectId).label;
    const semesterName = SEMESTERS.find(sem => sem.semesterId === item.semesterId).label;

    useEffect(() => {
        if (item?.endTime) {
            setEndTimePassed(new Date().toLocaleString() > new Date(item.endTime).toLocaleString());
        }
    }, [item.endTime]);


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

    return isConnected ? <View style={[styles.lectureCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.lectureTitle, { color: theme.colors.text }]}>
            {index + 1}. {item.topic}
        </Text>
        <View style={styles.itemRows}>
            <Text style={[styles.lectureDetail, { color: theme.colors.text + '80' }]}>
                Department: {departmentName || 'Not Found'}
            </Text>
            <Text style={[styles.lectureDetail, { color: theme.colors.text + '80' }]}>
                Course: {courseName}
            </Text>
        </View>
        <View style={styles.itemRows}>
            <Text style={[styles.lectureDetail, { color: theme.colors.text + '80' }]}>
                Subject: {subjectName}
            </Text>
            <Text style={[styles.lectureDetail, { color: theme.colors.text + '80' }]}>
                Semester: {semesterName}
            </Text>
        </View>
        <View style={styles.itemRows}>
            <Text style={[styles.lectureDetail, { color: theme.colors.text + '80' }]}>
                Room: {item.roomNumber}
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
                Complete: {item.isCompleted ? 'True' : 'False'}
            </Text>
        </View>
        <View style={styles.itemRows}>
            {endTimePassed ?
                <TouchableOpacity
                    style={[styles.attendanceButton, { backgroundColor: theme.colors.success }]}
                    onPress={() => navigation.navigate(NAVIGATION_ROUTES.ATTENDANCE_STUDENTS_SCREEN, { lectureId: item.lectureId })}
                >
                    <Text style={{ color: 'white' }}>View Attendence</Text>
                </TouchableOpacity> :
                <TouchableOpacity
                    style={[styles.attendanceButton, { backgroundColor: theme.colors.success }]}
                    onPress={() => navigation.navigate(NAVIGATION_ROUTES.ATTENDANCE_SCREEN, { lectureId: item.lectureId })}>
                    <Text style={{ color: 'white' }}>Take Attendence</Text>
                </TouchableOpacity>}
        </View>
    </View> : <View style={[styles.lectureCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Text style={[styles.lectureTitle, { color: theme.colors.text }]}>
            <Skeleton style={[styles.lectureDetail, { color: theme.colors.text + '80' }]} />
        </Text>
        <View style={styles.itemRows}>
            <Skeleton style={[styles.lectureDetail, { color: theme.colors.text + '80' }]} />
            <Skeleton style={[styles.lectureDetail, { color: theme.colors.text + '80' }]} />
        </View>
        <View style={styles.itemRows}>
            <Skeleton style={[styles.lectureDetail, { color: theme.colors.text + '80' }]} />
            <Skeleton style={[styles.lectureDetail, { color: theme.colors.text + '80' }]} />
        </View>
        <View style={styles.itemRows}>
            <Skeleton style={[styles.lectureDetail, { color: theme.colors.text + '80' }]} />
            <Skeleton style={[styles.lectureDetail, { color: theme.colors.text + '80' }]} />
        </View>
        <View style={styles.itemRows}>
            <Skeleton style={[styles.lectureDetail, { color: theme.colors.text + '80' }]} />
            <Skeleton style={[styles.lectureDetail, { color: theme.colors.text + '80' }]} />
        </View>
        <View style={[styles.itemRows, { justifyContent: 'center' }]}>
            <Skeleton width={width * 0.85} height={40} />
        </View>
    </View>;
};

const LectureView = () => {
    const { theme } = useTheme();
    const navigation = useNavigation();
    const { socket, lectures, retryFetchUserData } = useUser();
    const [refreshing, setRefreshing] = useState(false);
    const [selectedDate, setSelectedDate] = useState({
        today: new Date(),
        selection: false
    });
    const [showDatePicker, setShowDatePicker] = useState(false);
    const flatListRef = useRef(null);
    const { isConnected } = useNetwork();

    const generateDateRange = () => {
        const dates = [];
        const today = new Date();
        for (let i = -7; i <= 7; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            dates.push(date);
        }
        return [...new Set(dates.map((d) => d.toISOString()))].map((d) => new Date(d));
    };

    const [dateRange] = useState(generateDateRange());

    useEffect(() => {
        const todayIndex = dateRange.findIndex(
            (date) => date.toDateString() === new Date().toDateString()
        );
        if (todayIndex !== -1 && flatListRef.current) {
            flatListRef.current.scrollToIndex({ index: todayIndex, animated: false });
        }
    }, [dateRange]);

    const onDateChange = (event, newDate) => {
        setShowDatePicker(false);
        if (newDate) {
            setSelectedDate({ today: newDate, selection: true });
        }
    };

    const filteredLectures = useMemo(() => {
        if (!selectedDate.today) return lectures;
        return lectures.filter((lecture) => {
            const lectureDate = lecture.lectureDate ? new Date(lecture.lectureDate) : null;
            return (
                lectureDate instanceof Date &&
                !isNaN(lectureDate) &&
                lectureDate.toDateString() === selectedDate.today.toDateString()
            );
        });
    }, [lectures, selectedDate.today]);

    const onRefresh = async () => {
        setRefreshing(true);
        try {
            await retryFetchUserData();
        } finally {
            setRefreshing(false);
        }
    };

    const renderDateItem = ({ item: date }) => {
        const isSelected = selectedDate.today && date.toDateString() === selectedDate.today.toDateString();
        const isToday = date.toDateString() === new Date().toDateString();
        return (
            <TouchableOpacity
                style={[
                    styles.dateItem,
                    {
                        backgroundColor: isSelected
                            ? theme.colors.primary + '50'
                            : isToday
                                ? theme.colors.success + '50'
                                : theme.colors.cardBackground,
                        borderColor: isToday ? theme.colors.success : theme.colors.border,
                    },
                ]}
                onPress={() => setSelectedDate({ today: date })}
            >
                <Text
                    style={[
                        styles.dateText,
                        {
                            color: isSelected || isToday ? theme.colors.text : theme.colors.text,
                        },
                    ]}
                >
                    {date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </Text>
            </TouchableOpacity>
        );
    };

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
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.card }]}>
            <View style={[styles.header, cardShadow, { backgroundColor: theme.colors.background }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft size={22} color={theme.colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Lectures</Text>
                <View style={styles.actionBox}>
                    <TouchableOpacity
                        onPress={() => navigation.navigate(NAVIGATION_ROUTES.LECTURE_SCHEDULE)}
                        style={styles.backButton}
                    >
                        <PlusCircle size={22} color={theme.colors.text} />
                    </TouchableOpacity>
                </View>
            </View>
            <View>
                {isConnected ? <View style={styles.datePickerContainer}>
                    {selectedDate.selection ? <View style={[styles.clearSelectedDate, { borderColor: theme.colors.border }]}>
                        <Text style={[styles.clearSelectedDateText, { color: theme.colors.text }]}>{selectedDate.today.toDateString()}</Text>
                        <TouchableOpacity onPress={() => {
                            setSelectedDate({ selection: false });
                        }}>
                            <Trash2 color={theme.colors.red} />
                        </TouchableOpacity>
                    </View> : <FlatList
                        ref={flatListRef}
                        data={dateRange}
                        renderItem={renderDateItem}
                        keyExtractor={(item) => item.toISOString()}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.dateList}
                        contentContainerStyle={styles.dateListContent}
                        scrollEventThrottle={12}
                        getItemLayout={(data, index) => ({
                            length: moderateScale(60),
                            offset: moderateScale(55) * index,
                            index,
                        })}
                    />}
                    <TouchableOpacity
                        style={[styles.datePickerButton, { backgroundColor: theme.colors.cardBackground, borderColor: theme.colors.border }]}
                        onPress={() => setShowDatePicker(true)}
                    >
                        <CalendarSearch size={20} color={theme.colors.text} />
                    </TouchableOpacity>
                    {showDatePicker && (
                        <DateTimePicker
                            value={selectedDate.today}
                            mode="date"
                            display={Platform.OS === 'ios' ? 'inline' : 'default'}
                            onChange={onDateChange}
                        />
                    )}
                </View>
                    : <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.datePickerContainer, { gap: 10 }]}>
                        {[1, 2, 3, 4, 5, 6, 7].map((index) => <Skeleton key={index} height={24} />)}
                    </ScrollView>}
            </View>
            <View style={styles.content}>
                <View>
                    {filteredLectures.length === 0 ? (
                        <Text style={[styles.noLectures, { color: theme.colors.text + '80' }]}>
                            No lectures scheduled{selectedDate.today ? ' for this date' : ''}.
                        </Text>
                    ) : (
                        <FlatList
                            data={filteredLectures.reverse()}
                            renderItem={({ item, index }) => <RenderLecture item={item} index={index} />}
                            keyExtractor={(item, index) => `${item._id || 'no-id'}-${index}`}
                            showsVerticalScrollIndicator={false}
                            refreshControl={
                                <RefreshControl
                                    refreshing={refreshing}
                                    onRefresh={onRefresh}
                                    colors={[theme.colors.primary]}
                                    tintColor={theme.colors.primary}
                                />
                            }
                            contentContainerStyle={styles.list}
                            ListHeaderComponent={<View style={styles.listHeader} />}
                        />
                    )}
                </View>
            </View>
        </SafeAreaView>
    );
};

export default LectureView;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // height: '100%'
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(10),
        borderBottomLeftRadius: moderateScale(12),
        borderBottomRightRadius: moderateScale(12),
    },
    backButton: {
        justifyContent: 'center',
        alignItems: 'center',
        width: moderateScale(40),
        height: moderateScale(40),
        borderRadius: moderateScale(8),
    },
    headerTitle: {
        fontSize: moderateScale(18),
        fontWeight: '600',
        flex: 1,
        textAlign: 'center',
    },
    actionBox: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    content: {
        flex: 1,
        paddingHorizontal: scale(10),
    },
    clearSelectedDate: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: verticalScale(6),
        paddingHorizontal: scale(10),
        borderRadius: moderateScale(10),
        borderWidth: 1,
        marginRight: scale(10),
    },
    clearSelectedDateText: {
        fontSize: moderateScale(13),
        fontWeight: '600',
    },
    datePickerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: verticalScale(10),
    },
    dateList: {
        maxHeight: verticalScale(40),
        flexGrow: 0,
    },
    dateListContent: {
        paddingHorizontal: scale(10),
    },
    dateItem: {
        width: moderateScale(60),
        paddingVertical: verticalScale(4),
        borderRadius: moderateScale(10),
        borderWidth: 1,
        marginRight: scale(10),
        justifyContent: 'center',
        alignItems: 'center',
    },
    dateText: {
        fontSize: moderateScale(13),
        fontWeight: '500',
    },
    datePickerButton: {
        paddingHorizontal: scale(10),
        paddingVertical: verticalScale(5),
        borderRadius: moderateScale(10),
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        paddingBottom: verticalScale(15),
        gap: 8
    },
    listHeader: {
        // height: verticalScale(10),
    },
    lectureCard: {
        padding: moderateScale(10),
        borderRadius: moderateScale(10),
        borderWidth: 1,
        // marginBottom: verticalScale(12),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: verticalScale(2) },
        shadowOpacity: 0.1,
        shadowRadius: moderateScale(3),
        elevation: 2,
    },
    itemRows: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: verticalScale(4),
        gap: 20
    },
    lectureTitle: {
        fontSize: moderateScale(16),
        fontWeight: '700',
        marginBottom: verticalScale(8),
    },
    lectureDetail: {
        fontSize: moderateScale(13),
        flex: 1,
    },
    noLectures: {
        fontSize: moderateScale(15),
        textAlign: 'center',
        marginTop: verticalScale(20),
    },
    attendanceButton: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: verticalScale(8),
        borderRadius: moderateScale(8),
        marginTop: verticalScale(6),
    },
});