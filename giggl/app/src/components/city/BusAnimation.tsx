// BusAnimation.tsx: 2D animated bus transition simulating district voyages in Tamil Nadu
import React, { useEffect } from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withRepeat, 
  withSequence,
  Easing 
} from "react-native-reanimated";
import { Bus } from "lucide-react-native";

interface BusAnimationProps {
  sourceDistrict: string;
  destinationDistrict: string;
  onComplete: () => void;
}

export function BusAnimation({ sourceDistrict, destinationDistrict, onComplete }: BusAnimationProps) {
  const { width } = Dimensions.get("window");
  const busX = useSharedValue(-100);
  const busBounce = useSharedValue(0);

  useEffect(() => {
    // 1. Rumble/bounce motion repeating
    busBounce.value = withRepeat(
      withSequence(
        withTiming(-3, { duration: 150, easing: Easing.linear }),
        withTiming(0, { duration: 150, easing: Easing.linear })
      ),
      -1,
      true
    );

    // 2. Linear traversal across the screen
    busX.value = withTiming(width + 100, { duration: 3000, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }, () => {
      onComplete();
    });
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: busX.value },
        { translateY: busBounce.value },
      ],
    };
  });

  return (
    <View style={styles.container}>
      <Text style={styles.subtext}>BOARDING PUBLIC TRANSIT</Text>
      <Text style={styles.title}>Traveling from {sourceDistrict} to {destinationDistrict}...</Text>
      
      <View style={styles.road}>
        <Animated.View style={[styles.busWrapper, animatedStyle]}>
          <Bus size={42} color="#FF6321" />
          <View style={styles.exhaust} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(5, 5, 5, 0.95)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 99,
  },
  title: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
    marginTop: 4,
  },
  subtext: {
    color: "#FF6321",
    fontSize: 10,
    fontFamily: "monospace",
    letterSpacing: 2,
  },
  road: {
    width: "100%",
    height: 80,
    borderBottomWidth: 2,
    borderBottomColor: "#333",
    borderTopWidth: 2,
    borderTopColor: "#333",
    marginTop: 40,
    justifyContent: "center",
  },
  busWrapper: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
  },
  exhaust: {
    width: 6,
    height: 6,
    backgroundColor: "#FF6321",
    borderRadius: 3,
    marginLeft: 4,
    opacity: 0.6,
  },
});
export default BusAnimation;
