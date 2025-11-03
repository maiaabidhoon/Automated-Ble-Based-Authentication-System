import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    View,
    Platform,
} from 'react-native';
import { useState, useMemo } from 'react';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Dropdown } from 'react-native-element-dropdown';
import { DEPARTMENTS, COURSES, SUBJECTS, SEMESTERS } from '../../../constants/lectureConstants';
import { useTheme } from '../../../contexts/ThemeContext';
import { AlarmClock, ArrowLeft, CheckCircleIcon } from 'lucide-react-native';
import { moderateScale, verticalScale, scale } from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import { APIs } from '../../../constants/apis';
import { useUser } from '../../../contexts/UserContext';

const LectureSchedule = () => {
    const { theme } = useTheme();
    const { user, retryFetchUserData, todayLectures } = useUser();
    const navigation = useNavigation();

    const now = new Date();
    const initialEndTime = new Date(now.getTime() + 50 * 60 * 1000);

    const [form, setForm] = useState({
        department: null,
        course: null,
        subject: null,
        semester: null,
        topic: '',
        roomNumber: '',
        date: new Date(now),
        startTime: new Date(now),
        endTime: new Date(initialEndTime),
    });

    const [isEndTimeManuallySet, setIsEndTimeManuallySet] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showStartTime, setShowStartTime] = useState(false);
    const [showEndTime, setShowEndTime] = useState(false);

    const onChange = (key, value) => {
        let newForm = { ...form };

        if (typeof value === 'object' && value.label) {
            // Handle dropdown selections
            newForm = {
                ...newForm,
                [key]: value.label,
                [`${key}Id`]: value.departmentId || value.courseId || value.subjectId || value.semesterId,
            };
        } else if (key === 'startTime' && value) {
            // Update startTime and conditionally update endTime
            const newStartTime = new Date(value);
            newForm = {
                ...newForm,
                startTime: newStartTime,
            };
            if (!isEndTimeManuallySet) {
                newForm.endTime = new Date(newStartTime.getTime() + 50 * 60 * 1000);
            }
            console.log('Start time selected:', newStartTime.toLocaleTimeString(), 'End time:', newForm.endTime.toLocaleTimeString());
        } else if (key === 'endTime' && value) {
            // Update endTime and mark it as manually set
            newForm = {
                ...newForm,
                endTime: new Date(value),
            };
            setIsEndTimeManuallySet(true);
            console.log('End time manually set:', newForm.endTime.toLocaleTimeString());
        } else {
            // Handle other inputs
            newForm = {
                ...newForm,
                [key]: value,
            };
        }

        setForm(newForm);
        console.log('Form updated:', {
            ...newForm,
            startTime: newForm.startTime.toLocaleTimeString(),
            endTime: newForm.endTime.toLocaleTimeString(),
        });
    };

    const filteredSubjects = useMemo(() => {
        if (!form.departmentId || !form.courseId) return SUBJECTS;

        const selectedDate = form.date.toISOString().split('T')[0];
        return SUBJECTS.filter((subject) => {
            return !todayLectures.some((lecture) => {
                const lectureDate = new Date(lecture.lectureDate).toISOString().split('T')[0];
                return (
                    lecture.departmentId === form.departmentId &&
                    lecture.courseId === form.courseId &&
                    lecture.subjectId === subject.subjectId &&
                    new Date(lecture.lectureDate).toDateString() === new Date().toDateString() &&
                    lecture.semesterId === form.semesterId &&
                    lectureDate === selectedDate
                );
            });
        });
    }, [form.departmentId, form.courseId, form.date, form.semesterId, todayLectures]);

    const handleSubmit = async () => {
        if (!form.departmentId) return Alert.alert('Please select a Department');
        if (!form.courseId) return Alert.alert('Please select a Course');
        if (!form.subjectId) return Alert.alert('Please select a Subject');
        if (!form.semesterId) return Alert.alert('Please select a Semester');
        if (!form.topic.trim()) return Alert.alert('Please enter the Lecture Topic');
        if (!form.roomNumber.trim()) return Alert.alert('Please enter the Room/Lab Number');
        if (form.endTime <= form.startTime) return Alert.alert('End Time must be after Start Time');

        const selectedDate = form.date.toISOString().split('T')[0];
        const isLectureScheduled = todayLectures.some((lecture) => {
            const lectureDate = new Date(lecture.lectureDate).toISOString().split('T')[0];
            return (
                lecture.departmentId === form.departmentId &&
                lecture.courseId === form.courseId &&
                lecture.semesterId === form.semesterId &&
                lecture.subjectId === form.subjectId &&
                new Date(lecture.lectureDate).toDateString() === new Date().toDateString() &&
                lectureDate === selectedDate
            );
        });

        if (isLectureScheduled) {
            return Alert.alert(
                'Scheduling Conflict',
                'A lecture for this subject in the selected department and course is already scheduled for today.'
            );
        }

        try {
            const response = await fetch(`${APIs.BASE_URL}/api/teacher/scheduleLecture`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.userId,
                    departmentId: form.departmentId,
                    courseId: form.courseId,
                    subjectId: form.subjectId,
                    semesterId: form.semesterId,
                    topic: form.topic,
                    lectureDate: form.date,
                    roomNumber: form.roomNumber,
                    startTime: form.startTime,
                    endTime: form.endTime,
                }),
            });

            await retryFetchUserData();
            const data = await response.json();
            console.log('✅ Lecture Scheduled:', data);
            navigation.goBack();
        } catch (error) {
            console.error('❌ Schedule Error:', error);
            Alert.alert('Failed to schedule lecture');
        }
    };

    const cardShadow = Platform.select({
        ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: verticalScale(2) },
            shadowOpacity: 0.1,
            shadowRadius: moderateScale(4),
        },
        android: { elevation: moderateScale(2) },
    });

    return (
        <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.colors.card }]}>
            <View style={[styles.header, cardShadow, { backgroundColor: theme.colors.background }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft size={22} color={theme.colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Lecture Schedule</Text>
                <View style={styles.actionBox}>
                    <TouchableOpacity onPress={handleSubmit} style={styles.backButton}>
                        <CheckCircleIcon size={22} color={theme.colors.success} />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.content}>
                <Dropdown
                    style={[styles.dropdown, { borderColor: theme.colors.border, backgroundColor: theme.colors.background }]}
                    placeholderStyle={{ color: theme.colors.secondaryText }}
                    selectedTextStyle={{ color: theme.colors.text }}
                    itemContainerStyle={{ backgroundColor: theme.colors.card, borderRadius: styles.dropdown.borderRadius, borderBottomWidth: styles.dropdown.borderWidth }}
                    containerStyle={{ backgroundColor: theme.colors.background, borderRadius: styles.dropdown.borderRadius }}
                    itemTextStyle={{ color: theme.colors.text }}
                    activeColor={theme.colors.background}
                    search={true}
                    searchPlaceholder='Search Department'
                    data={DEPARTMENTS}
                    labelField="label"
                    valueField="label"
                    placeholder="Select Department"
                    value={form.department}
                    onChange={(item) => onChange('department', item)}
                />

                <Dropdown
                    style={[styles.dropdown, { borderColor: theme.colors.border, backgroundColor: theme.colors.background }]}
                    placeholderStyle={{ color: theme.colors.secondaryText }}
                    selectedTextStyle={{ color: theme.colors.text }}
                    itemContainerStyle={{ backgroundColor: theme.colors.card, borderRadius: styles.dropdown.borderRadius, borderBottomWidth: styles.dropdown.borderWidth }}
                    containerStyle={{ backgroundColor: theme.colors.background, borderRadius: styles.dropdown.borderRadius }}
                    itemTextStyle={{ color: theme.colors.text }}
                    activeColor={theme.colors.background}
                    search={true}
                    searchPlaceholder='Search Course'
                    data={COURSES}
                    labelField="label"
                    valueField="label"
                    placeholder="Select Course"
                    value={form.course}
                    onChange={(item) => onChange('course', item)}
                />

                <Dropdown
                    style={[styles.dropdown, { borderColor: theme.colors.border, backgroundColor: theme.colors.background }]}
                    placeholderStyle={{ color: theme.colors.secondaryText }}
                    selectedTextStyle={{ color: theme.colors.text }}
                    itemContainerStyle={{ backgroundColor: theme.colors.card, borderRadius: styles.dropdown.borderRadius, borderBottomWidth: styles.dropdown.borderWidth }}
                    containerStyle={{ backgroundColor: theme.colors.background, borderRadius: styles.dropdown.borderRadius }}
                    itemTextStyle={{ color: theme.colors.text }}
                    activeColor={theme.colors.background}
                    search={true}
                    searchPlaceholder='Search Semester'
                    data={SEMESTERS}
                    labelField="label"
                    valueField="label"
                    placeholder="Select Semester"
                    value={form.semester}
                    onChange={(item) => onChange('semester', item)}
                />

                <TouchableOpacity onPress={() => setShowDatePicker(true)} style={[styles.dateBtn, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
                    <Text style={{ color: theme.colors.text }}>📅 {form.date.toDateString()}</Text>
                </TouchableOpacity>
                {showDatePicker && (
                    <DateTimePicker
                        value={form.date}
                        minimumDate={new Date()}
                        mode="date"
                        onChange={(event, date) => {
                            console.log('Date picker event:', event, 'Selected date:', date);
                            setShowDatePicker(Platform.OS === 'ios');
                            if (date) onChange('date', date);
                        }}
                    />
                )}

                <Dropdown
                    style={[styles.dropdown, { borderColor: theme.colors.border, backgroundColor: theme.colors.background }]}
                    placeholderStyle={{ color: theme.colors.secondaryText }}
                    selectedTextStyle={{ color: theme.colors.text }}
                    itemContainerStyle={{ backgroundColor: theme.colors.card, borderRadius: styles.dropdown.borderRadius, borderBottomWidth: styles.dropdown.borderWidth }}
                    containerStyle={{ backgroundColor: theme.colors.background, borderRadius: styles.dropdown.borderRadius }}
                    itemTextStyle={{ color: theme.colors.text }}
                    activeColor={theme.colors.background}
                    search={true}
                    searchPlaceholder='Search Subject'
                    data={filteredSubjects}
                    labelField="label"
                    valueField="label"
                    placeholder="Select Subject"
                    value={form.subject}
                    onChange={(item) => onChange('subject', item)}
                />

                <TextInput
                    placeholder="Enter Lecture Topic"
                    value={form.topic}
                    onChangeText={(text) => onChange('topic', text)}
                    placeholderTextColor={theme.colors.secondaryText}
                    style={[styles.input, { color: theme.colors.text, backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}
                />

                <TextInput
                    placeholder="Enter Room/Lab Number"
                    value={form.roomNumber}
                    onChangeText={(text) => onChange('roomNumber', text)}
                    placeholderTextColor={theme.colors.secondaryText}
                    style={[styles.input, { color: theme.colors.text, backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}
                />

                <View style={styles.timeBox}>
                    <TouchableOpacity onPress={() => setShowStartTime(true)} style={[styles.dateBtn, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
                        <AlarmClock size={18} color={theme.colors.text} />
                        <Text style={{ color: theme.colors.text }}>Start: {form.startTime.toLocaleTimeString()}</Text>
                    </TouchableOpacity>
                    {showStartTime && (
                        <DateTimePicker
                            value={form.startTime}
                            mode="time"
                            onChange={(event, time) => {
                                console.log('Start time picker event:', event, 'Selected time:', time);
                                setShowStartTime(Platform.OS === 'ios');
                                if (time) onChange('startTime', time);
                            }}
                        />
                    )}

                    <TouchableOpacity onPress={() => setShowEndTime(true)} style={[styles.dateBtn, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
                        <AlarmClock size={18} color={theme.colors.text} />
                        <Text style={{ color: theme.colors.text }}>End: {form.endTime.toLocaleTimeString()}</Text>
                    </TouchableOpacity>
                    {showEndTime && (
                        <DateTimePicker
                            value={form.endTime}
                            mode="time"
                            onChange={(event, time) => {
                                console.log('End time picker event:', event, 'Selected time:', time);
                                setShowEndTime(Platform.OS === 'ios');
                                if (time) onChange('endTime', time);
                            }}
                        />
                    )}
                </View>
            </View>
        </ScrollView>
    );
};

export default LectureSchedule;

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: scale(10),
        paddingVertical: scale(10),
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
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
        flex: 1,
        textAlign: 'center',
    },
    actionBox: {
        flexDirection: 'row',
    },
    content: {
        padding: 20,
    },
    dropdown: {
        height: 50,
        borderRadius: 8,
        borderWidth: 1,
        paddingHorizontal: 10,
        marginBottom: 15,
    },
    input: {
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 10,
        marginBottom: 15,
        fontSize: 16,
    },
    timeBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
    },
    dateBtn: {
        flex: 1,
        flexDirection: 'row',
        gap: 10,
        padding: 12,
        borderWidth: 1,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 15,
    },
});