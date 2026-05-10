import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { deleteTask, getTaskById, updateTaskStatus } from "../lib/database";

type Task = {
  id: number;
  title: string;
  description: string;
  status: string;
};

const STATUS_CONFIG: Record<
  string,
  { color: string; bg: string; icon: keyof typeof Ionicons.glyphMap; label: string }
> = {
  pending: { color: "#9a8a7a", bg: "#ede8e0", icon: "ellipse-outline", label: "Pending" },
  "in-progress": { color: "#b89a50", bg: "#f5edcc", icon: "time-outline", label: "Ongoing" },
  completed: { color: "#7a9a50", bg: "#e8f0d8", icon: "checkmark-circle", label: "Completed" },
};

const NEXT_STATUS: Record<string, string> = {
  pending: "in-progress",
  "in-progress": "completed",
  completed: "pending",
};
const NEXT_LABEL: Record<string, string> = {
  pending: "Mark as Ongoing",
  "in-progress": "Mark as Complete",
  completed: "Reset to Pending",
};
const NEXT_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  pending: "play-circle",
  "in-progress": "checkmark-done-circle",
  completed: "refresh-circle",
};
const NEXT_COLOR: Record<string, string> = {
  pending: "#6b7c45",
  "in-progress": "#7a9a50",
  completed: "#9a8a7a",
};

function AnimatedRow({
  icon,
  label,
  children,
  delay,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  children: React.ReactNode;
  delay: number;
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 450, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 450, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.row, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <View style={styles.rowIconWrap}>
        <Ionicons name={icon} size={15} color="#6b7c45" />
      </View>
      <View style={styles.rowContent}>
        <Text style={styles.rowLabel}>{label}</Text>
        {children}
      </View>
    </Animated.View>
  );
}

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const raw = getTaskById(Number(id)) as Task | null;
  const [task, setTask] = useState<Task | null>(raw);

  const cardAnim = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(30)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(cardAnim, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(cardSlide, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  if (!task) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Task not found.</Text>
      </View>
    );
  }

  const cfg = STATUS_CONFIG[task.status] ?? STATUS_CONFIG["pending"];
  const nextStatus = NEXT_STATUS[task.status];

  const handleStatusChange = () => {
    Animated.sequence([
      Animated.spring(btnScale, { toValue: 0.92, useNativeDriver: true }),
      Animated.spring(btnScale, { toValue: 1, friction: 3, useNativeDriver: true }),
    ]).start();
    updateTaskStatus(task.id, nextStatus);
    setTask({ ...task, status: nextStatus });
  };

  const handleDelete = () => {
    Alert.alert("Delete Task", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteTask(task.id);
          router.push("/tasks");
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>

      {/* Header card */}
      <Animated.View style={[styles.headerCard, { opacity: cardAnim, transform: [{ translateY: cardSlide }] }]}>
        <View style={styles.headerTop}>
          <View style={styles.headerIconWrap}>
            <Ionicons name="document-text" size={28} color="#f5f0e8" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerCardLabel}>Task #{task.id}</Text>
            <Text style={styles.headerCardTitle} numberOfLines={2}>{task.title}</Text>
          </View>
        </View>

        {/* Status badge inside header */}
        <View style={[styles.headerStatusChip, { backgroundColor: cfg.bg }]}>
          <Ionicons name={cfg.icon} size={14} color={cfg.color} />
          <Text style={[styles.headerStatusText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>
      </Animated.View>

      {/* Progress button — big prominent CTA */}
      <Animated.View style={{ transform: [{ scale: btnScale }] }}>
        <TouchableOpacity
          style={[styles.progressBtn, { backgroundColor: NEXT_COLOR[task.status] }]}
          onPress={handleStatusChange}
          activeOpacity={0.85}
        >
          <Ionicons name={NEXT_ICON[task.status]} size={22} color="#f5f0e8" />
          <Text style={styles.progressBtnText}>{NEXT_LABEL[task.status]}</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Detail card */}
      <Animated.View style={[styles.detailCard, { opacity: cardAnim, transform: [{ translateY: cardSlide }] }]}>
        <Text style={styles.sectionLabel}>Task Information</Text>

        <AnimatedRow icon="finger-print" label="Task ID" delay={100}>
          <Text style={styles.rowValue}>#{task.id}</Text>
        </AnimatedRow>
        <View style={styles.divider} />

        <AnimatedRow icon="pencil" label="Title" delay={180}>
          <Text style={styles.rowValue}>{task.title}</Text>
        </AnimatedRow>
        <View style={styles.divider} />

        <AnimatedRow icon="reader-outline" label="Description" delay={260}>
          <Text style={styles.rowValue}>{task.description || "No description provided."}</Text>
        </AnimatedRow>
        <View style={styles.divider} />

        <AnimatedRow icon="flag-outline" label="Current Status" delay={340}>
          <View style={[styles.statusChip, { backgroundColor: cfg.bg }]}>
            <Ionicons name={cfg.icon} size={13} color={cfg.color} />
            <Text style={[styles.statusChipText, { color: cfg.color }]}>{cfg.label}</Text>
          </View>
        </AnimatedRow>
      </Animated.View>

      {/* Action row */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.push("/tasks")} activeOpacity={0.8}>
          <View style={styles.backButtonBlock}>
            <Ionicons name="arrow-back" size={18} color="#f5f0e8" />
          </View>
          <Text style={styles.backButtonText}>Back to Tasks</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete} activeOpacity={0.8}>
          <Ionicons name="trash-outline" size={18} color="#b87a5a" />
        </TouchableOpacity>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#f2ede3" },
  container: { padding: 20, paddingBottom: 40, gap: 14 },

  headerCard: {
    backgroundColor: "#6b7c45",
    borderRadius: 18,
    padding: 20,
    shadowColor: "#4a5830",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
    gap: 14,
  },
  headerTop: { flexDirection: "row", alignItems: "flex-start", gap: 14 },
  headerIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#4a5830",
    justifyContent: "center",
    alignItems: "center",
  },
  headerCardLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#c9d4a8",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  headerCardTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#f5f0e8",
    lineHeight: 26,
  },
  headerStatusChip: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  headerStatusText: { fontSize: 13, fontWeight: "700", textTransform: "capitalize" },

  // Big progress CTA
  progressBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    paddingVertical: 16,
    gap: 10,
    shadowColor: "#4a5830",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  progressBtnText: {
    color: "#f5f0e8",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.3,
  },

  detailCard: {
    backgroundColor: "#faf8f2",
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e0d8c8",
    shadowColor: "#4a5830",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#9aaa80",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    padding: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#ede8dc",
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 16,
    gap: 12,
  },
  rowIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#e8f0d8",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  rowContent: { flex: 1 },
  rowLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#9aaa80",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  rowValue: { fontSize: 15, color: "#3a4a24", fontWeight: "500", lineHeight: 22 },
  divider: { height: 1, backgroundColor: "#ede8dc", marginHorizontal: 16 },
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    marginTop: 2,
  },
  statusChipText: { fontSize: 13, fontWeight: "700", textTransform: "capitalize" },

  actionRow: { flexDirection: "row", gap: 10 },
  backButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#6b7c45",
    overflow: "hidden",
  },
  backButtonBlock: {
    width: 46,
    height: 48,
    backgroundColor: "#6b7c45",
    justifyContent: "center",
    alignItems: "center",
  },
  backButtonText: {
    flex: 1,
    textAlign: "center",
    color: "#6b7c45",
    fontSize: 14,
    fontWeight: "700",
  },
  deleteButton: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: "#faf8f2",
    borderWidth: 1.5,
    borderColor: "#e8d8c8",
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: { color: "#b87a5a", fontSize: 16, textAlign: "center", marginTop: 40 },
});
