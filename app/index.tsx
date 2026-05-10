import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getTasks, initDB } from "../lib/database";

type Task = { id: number; title: string; description: string; status: string };

export default function HomeScreen() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const [stats, setStats] = useState({ pending: 0, inProgress: 0, completed: 0, total: 0 });

  useEffect(() => {
    initDB();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const data = getTasks() as Task[];
      setStats({
        pending: data.filter((t) => t.status === "pending").length,
        inProgress: data.filter((t) => t.status === "in-progress").length,
        completed: data.filter((t) => t.status === "completed").length,
        total: data.length,
      });
    }, [])
  );

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handlePressIn = () =>
    Animated.spring(buttonScale, { toValue: 0.95, useNativeDriver: true }).start();
  const handlePressOut = () =>
    Animated.spring(buttonScale, { toValue: 1, friction: 3, useNativeDriver: true }).start();

  return (
    <View style={styles.container}>
      <View style={styles.bgCircle} />
      <View style={styles.bgCircleSmall} />

      <Animated.View
        style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
      >
        <View style={styles.iconBlock}>
          <Ionicons name="checkmark-done" size={32} color="#f5f0e8" />
        </View>

        <Text style={styles.title}>Mini Task</Text>
        <Text style={styles.subtitle}>Stay organized.{"\n"}Get things done.</Text>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: "#ede8e0" }]}>
            <Text style={[styles.statNum, { color: "#9a8a7a" }]}>{stats.pending}</Text>
            <Text style={[styles.statLabel, { color: "#9a8a7a" }]}>Pending</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#f5edcc" }]}>
            <Text style={[styles.statNum, { color: "#b89a50" }]}>{stats.inProgress}</Text>
            <Text style={[styles.statLabel, { color: "#b89a50" }]}>Ongoing</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#e8f0d8" }]}>
            <Text style={[styles.statNum, { color: "#7a9a50" }]}>{stats.completed}</Text>
            <Text style={[styles.statLabel, { color: "#7a9a50" }]}>Done</Text>
          </View>
        </View>

        <Animated.View style={{ transform: [{ scale: buttonScale }], width: "100%" }}>
          <TouchableOpacity
            style={styles.pillButton}
            onPress={() => router.push("/tasks")}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            activeOpacity={1}
          >
            <View style={styles.pillDot} />
            <Text style={styles.pillButtonText}>Open Task Board</Text>
            <View style={styles.pillArrow}>
              <Ionicons name="arrow-forward" size={16} color="#f5f0e8" />
            </View>
          </TouchableOpacity>
        </Animated.View>

        <Text style={styles.totalText}>{stats.total} total tasks</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2ede3",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  bgCircle: {
    position: "absolute",
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: "#d6dfc0",
    top: -80,
    right: -80,
    opacity: 0.5,
  },
  bgCircleSmall: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "#c9d4a8",
    bottom: 60,
    left: -50,
    opacity: 0.35,
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 28,
    width: "100%",
  },
  iconBlock: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: "#6b7c45",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#4a5830",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  title: {
    fontSize: 40,
    fontWeight: "900",
    color: "#3a4a24",
    letterSpacing: -1,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: "#7a8a60",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 28,
    fontWeight: "500",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 28,
    width: "100%",
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  statNum: {
    fontSize: 26,
    fontWeight: "900",
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    marginTop: 2,
  },
  pillButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#6b7c45",
    paddingVertical: 16,
    paddingLeft: 20,
    paddingRight: 12,
    borderRadius: 50,
    gap: 10,
    width: "100%",
    shadowColor: "#4a5830",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  pillDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#c9d4a8",
  },
  pillButtonText: {
    flex: 1,
    color: "#f5f0e8",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  pillArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#4a5830",
    justifyContent: "center",
    alignItems: "center",
  },
  totalText: {
    marginTop: 14,
    fontSize: 13,
    color: "#9aaa80",
    fontWeight: "600",
  },
});
