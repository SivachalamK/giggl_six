// WeatherOverlay.tsx: Ambient climatic layer (rain showers, cloudy haze, thunder or sunny gradients)
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { CloudRain, CloudLightning, Sun, Cloud } from "lucide-react-native";

interface WeatherOverlayProps {
  conditions: string;
  rainProbability: number;
}

export function WeatherOverlay({ conditions, rainProbability }: WeatherOverlayProps) {
  const isWet = rainProbability >= 60 || conditions.toLowerCase().includes("rain");
  const isStormy = conditions.toLowerCase().includes("thunder");
  const isSunny = conditions.toLowerCase().includes("clear") || conditions.toLowerCase().includes("sun");

  return (
    <View style={[styles.overlay, isWet ? styles.rainBg : isSunny ? styles.sunnyBg : styles.cloudyBg]}>
      <View style={styles.content}>
        {isStormy ? (
          <CloudLightning size={24} color="#FBBF24" style={styles.pulse} />
        ) : isWet ? (
          <CloudRain size={24} color="#60A5FA" style={styles.float} />
        ) : isSunny ? (
          <Sun size={24} color="#F59E0B" style={styles.spin} />
        ) : (
          <Cloud size={24} color="#9CA3AF" style={styles.float} />
        )}
        
        <View style={styles.meta}>
          <Text style={styles.desc}>{conditions.toUpperCase()}</Text>
          <Text style={styles.prob}>RAIN PROBABILITY: {rainProbability}%</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    padding: 14,
    borderRadius: 20,
    borderWidth: 1,
    marginVertical: 8,
  },
  rainBg: {
    backgroundColor: "rgba(30, 41, 59, 0.4)",
    borderColor: "rgba(96, 165, 250, 0.3)",
  },
  sunnyBg: {
    backgroundColor: "rgba(120, 53, 4, 0.15)",
    borderColor: "rgba(245, 158, 11, 0.3)",
  },
  cloudyBg: {
    backgroundColor: "rgba(17, 24, 39, 0.4)",
    borderColor: "rgba(156, 163, 175, 0.2)",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
  },
  meta: {
    marginLeft: 12,
  },
  desc: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "900",
  },
  prob: {
    color: "#888",
    fontSize: 8,
    fontWeight: "bold",
    fontFamily: "monospace",
    marginTop: 2,
  },
  float: {
    transform: [{ translateY: 1 }],
  },
  pulse: {
    opacity: 0.8,
  },
  spin: {
    transform: [{ rotate: "0deg" }],
  },
});
export default WeatherOverlay;
