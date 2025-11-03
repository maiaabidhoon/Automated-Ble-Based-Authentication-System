import { FlatList, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useMemo } from 'react'
import { moderateScale, scale, verticalScale } from 'react-native-size-matters';
import { ArrowLeft, UserCircleIcon } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../../../contexts/ThemeContext';
import { useUser } from '../../../contexts/UserContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import FastImage from '@d11/react-native-fast-image';

const AttenStudentView = () => {
    const navigation = useNavigation();
    const { theme } = useTheme();
    const route = useRoute();
    const { lectureId } = route.params;
    const { lectures, allStudents } = useUser();

    console.log(allStudents);

    const lectureDetails = lectures.find(lec => lec?.lectureId === lectureId);

    const attendedStudents = useMemo(() => {
        if (!lectureDetails || !lectureDetails.students?.length) return [];
        const attendedIds = lectureDetails.students.map(s => s.studentId);
        return allStudents.filter(stu => attendedIds.includes(stu.userId));
    }, [lectureDetails, allStudents]);

    console.log(attendedStudents);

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
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
            <View style={[styles.header, cardShadow, { backgroundColor: theme.colors.background }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft size={22} color={theme.colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Student View</Text>
                <View style={styles.actionBox}>
                    <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
                        {attendedStudents.length}
                    </Text>
                    <UserCircleIcon color={theme.colors.text} />
                </View>
            </View>

            {attendedStudents.length > 0 ? (
                <FlatList
                    data={attendedStudents}
                    keyExtractor={(item) => item.studentId?.toString()}
                    contentContainerStyle={{ padding: scale(10) }}
                    renderItem={({ item, index }) => (
                        <View key={index} style={[styles.studentCard, { backgroundColor: theme.colors.card }]}>
                            <FastImage
                                style={{ width: 50, height: 50, borderRadius: 25, marginRight: 10 }}
                                source={
                                    item.photo?.length > 0
                                        ? { uri: item.photo[item.photo.length - 1].url, priority: FastImage.priority.high }
                                        : require('../../../assets/aabiddev.jpg')
                                }
                                resizeMode={FastImage.resizeMode.cover}
                            />
                            <View>
                                <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: '500' }}>
                                    {item.fullName || 'Unnamed Student'}
                                </Text>
                                <Text style={{ color: theme.colors.textSecondary }}>
                                    ID: {item.userId}
                                </Text>
                            </View>
                        </View>
                    )}
                />
            ) : (
                <View style={{ alignItems: 'center', marginTop: scale(20) }}>
                    <Text style={{ color: theme.colors.textSecondary }}>No students attended.</Text>
                </View>
            )}
        </SafeAreaView>
    );
};

export default AttenStudentView;

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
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
    },
    actionBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    studentCard: {
        flexDirection: 'row',
        padding: scale(10),
        borderRadius: 10,
        marginBottom: verticalScale(8),
        ...Platform.select({
            android: { elevation: 2 },
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 2,
            },
        }),
    },
});
