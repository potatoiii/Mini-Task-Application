import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { deleteTask, getTasks, updateTaskStatus } from "../lib/database";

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
  pending: {
    color: "#9a8a7a",
    bg: "#ede8e0",
    icon: "ellipse-outline",
    label: "Pending",
  },
  "in-progress": {
    color: "#b89a50",
    bg: "#f5edcc",
    icon: "time-outline",
    label: "Ongoing",
  },
  completed: {
    color: "#7a9a50",
    bg: "#e8f0d8",
    icon: "checkmark-circle",
    label: "Done",
  },
};

// What pressing the progress button does
const NEXT_STATUS: Record<string, string> = {
  pending: "in-progress",
  "in-progress": "completed",
  completed: "pending", // allows reset
};

const NEXT_LABEL: Record<string, string> = {
  pending: "Start",
  "in-progress": "Complete",
  completed: "Reset",
};

const NEXT_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  pending: "play",
  "in-progress": "checkmark-done",
  completed: "refresh",
};

const NEXT_COLOR: Record<string, string> = {
  pending: "#6b7c45",
  "in-progress": "#7a9a50",
  completed: "#9a8a7a",
};

function TaskCard({
  item,
  onDelete,
  onPress,
  onStatusChange,
  index,
}: {
  item: Task;
  onDelete: () => void;
  onPress: () => void;
  onStatusChange: (newStatus: string) => void;
  index: number;
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const progressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const cfg = STATUS_CONFIG[item.status] ?? STATUS_CONFIG["pending"];
  const nextStatus = NEXT_STATUS[item.status];
  const nextLabel = NEXT_LABEL[item.status];
  const nextIcon = NEXT_ICON[item.status];
  const nextColor = NEXT_COLOR[item.status];

  const handleProgressPress = () => {
    Animated.sequence([
      Animated.spring(progressScale, { toValue: 0.9, useNativeDriver: true }),
      Animated.spring(progressScale, { toValue: 1, friction: 3, useNativeDriver: true }),
    ]).start();
    onStatusChange(nextStatus);
  };

  return (
    <Animated.View
      style={[
        styles.card,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      {/* Left accent bar */}
      <View style={[styles.accentBar, { backgroundColor: cfg.color }]} />

      {/* Card body — tap to view detail */}
      <TouchableOpacity style={styles.cardBody} onPress={onPress} activeOpacity={0.7}>
        <View style={styles.cardTop}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          {/* Status chip */}
          <View style={[styles.statusChip, { backgroundColor: cfg.bg }]}>
            <Ionicons name={cfg.icon} size={11} color={cfg.color} />
            <Text style={[styles.statusChipText, { color: cfg.color }]}>{cfg.label}</Text>
          </View>
        </View>

        {!!item.description && (
          <Text style={styles.cardDesc} numberOfLines={1}>{item.description}</Text>
        )}

        {/* Progress button */}
        <Animated.View style={{ transform: [{ scale: progressScale }], alignSelf: "flex-start", marginTop: 10 }}>
          <TouchableOpacity
            style={[styles.progressBtn, { backgroundColor: nextColor }]}
            onPress={handleProgressPress}
            activeOpacity={0.85}
          >
            <Ionicons name={nextIcon} size={13} color="#f5f0e8" />
            <Text style={styles.progressBtnText}>
              {item.status === "completed" ? "Reset" : `Mark as ${nextLabel}`}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>

      {/* Delete button */}
      <TouchableOpacity style={styles.deleteBtn} onPress={onDelete} activeOpacity={0.8}>
        <Ionicons name="trash-outline" size={18} color="#b87a5a" />
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function TasksScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);

  useFocusEffect(
    useCallback(() => {
      setTasks(getTasks() as Task[]);
    }, [])
  );

  const handleDelete = (id: number) => {
    Alert.alert("Remove Task", "Delete this task permanently?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          deleteTask(id);
          setTasks((prev) => prev.filter((t) => t.id !== id));
        },
      },
    ]);
  };

  const handleStatusChange = (id: number, newStatus: string) => {
    updateTaskStatus(id, newStatus);
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );
  };

  // Counts for filter summary
  const pending = tasks.filter((t) => t.status === "pending").length;
  const inProgress = tasks.filter((t) => t.status === "in-progress").length;
  const completed = tasks.filter((t) => t.status === "completed").length;

  return (
    <View style={styles.container}>
      {/* Summary bar */}
      {tasks.length > 0 && (
        <View style={styles.summaryBar}>
          <View style={styles.summaryItem}>
            <View style={[styles.summaryDot, { backgroundColor: "#9a8a7a" }]} />
            <Text style={styles.summaryText}>{pending} Pending</Text>
          </View>
          <View style={styles.summaryItem}>
            <View style={[styles.summaryDot, { backgroundColor: "#b89a50" }]} />
            <Text style={styles.summaryText}>{inProgress} Ongoing</Text>
          </View>
          <View style={styles.summaryItem}>
            <View style={[styles.summaryDot, { backgroundColor: "#7a9a50" }]} />
            <Text style={styles.summaryText}>{completed} Done</Text>
          </View>
        </View>
      )}

      {/* Add button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push("/add-task")}
        activeOpacity={0.85}
      >
        <Ionicons name="add-circle-outline" size={20} color="#f5f0e8" />
        <Text style={styles.addButtonText}>New Task</Text>
      </TouchableOpacity>

      {tasks.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="clipboard-outline" size={52} color="#c9d4a8" />
          <Text style={styles.emptyText}>No tasks yet</Text>
          <Text style={styles.emptySubText}>Tap New Task to get started</Text>
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item, index }) => (
            <TaskCard
              item={item}
              index={index}
              onPress={() =>
                router.push({ pathname: "/task-detail", params: { id: item.id } })
              }
              onDelete={() => handleDelete(item.id)}
              onStatusChange={(newStatus) => handleStatusChange(item.id, newStatus)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f2ede3", padding: 16 },
  summaryBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#faf8f2",
    borderRadius: 12,
    paddingVertical: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e0d8c8",
  },
  summaryItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  summaryDot: { width: 8, height: 8, borderRadius: 4 },
  summaryText: { fontSize: 12, fontWeight: "700", color: "#6b7c55" },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#6b7c45",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginBottom: 16,
    gap: 10,
    shadowColor: "#4a5830",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  addButtonText: { flex: 1, color: "#f5f0e8", fontWeight: "700", fontSize: 15 },
  card: {
    flexDirection: "row",
    alignItems: "stretch",
    backgroundColor: "#faf8f2",
    borderRadius: 14,
    marginBottom: 12,
    overflow: "hidden",
    shadowColor: "#4a5830",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  accentBar: { width: 5 },
  cardBody: { flex: 1, padding: 14 },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#3a4a24",
    flex: 1,
  },
  cardDesc: { fontSize: 13, color: "#8a9a70" },
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "capitalize",
    letterSpacing: 0.2,
  },
  progressBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 5,
  },
  progressBtnText: {
    color: "#f5f0e8",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  deleteBtn: {
    width: 50,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5ede0",
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  emptyText: { color: "#6b7c45", fontSize: 18, fontWeight: "700" },
  emptySubText: { color: "#9aaa80", fontSize: 14 },
});
