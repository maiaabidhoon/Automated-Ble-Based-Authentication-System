import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';

const Skeleton = ({ 
  width = 60, 
  height = 16, 
  borderRadius = 4,
  style,
  backgroundColor = '#929191ff',
  shimmerColors = ['#cbcccb49', 'transparent', 'transparent']
}) => {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      })
    ).start();
  }, [shimmerAnim]);

  const translateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width * 2]
  });

  return (
    <View 
      style={[
        styles.skeletonBase, 
        { width, height, borderRadius, backgroundColor },
        style
      ]}
    >
      <Animated.View 
        style={[
          styles.gradientOverlay,
          {
            width: width * 3,
            height,
            borderRadius,
            transform: [{ translateX }],
          }
        ]}
      >
        <View style={[styles.gradientPart, { height, backgroundColor: shimmerColors[0] }]} />
        <View style={[styles.gradientPart, { height, backgroundColor: shimmerColors[1] }]} />
        <View style={[styles.gradientPart, { height, backgroundColor: shimmerColors[2] }]} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  skeletonBase: {
    overflow: 'hidden',
  },
  gradientOverlay: {
    flexDirection: 'row',
  },
  gradientPart: {
    flex: 1,
  },
});

export default Skeleton;