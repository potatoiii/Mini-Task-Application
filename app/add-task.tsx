import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { addTask } from "../lib/database";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending", color: "#9a8a7a", bg: "#ede8e0" },
  { value: "in-progress", label: "In Progress", color: "#b89a50", bg: "#f5edcc" },
  { value: "completed", label: "Completed", color: "#7a9a50", bg: "#e8f0d8" },
];

export default function AddTaskScreen() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("pending");

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert("Required", "Please enter a task title.");
      return;
    }
    addTask(title.trim(), description.trim(), status);
    Alert.alert("Saved!", "Your task has been added.", [
      {
        text: "OK",
        onPress: () => {
          setTitle("");
          setDescription("");
          setStatus("pending");
          router.push("/tasks");
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

        <Text style={styles.label}>Task Title</Text>
        <View style={styles.inputWrapper}>
          <View style={styles.inputAccent} />
          <TextInput
            style={styles.input}
            placeholder="What needs to be done?"
            placeholderTextColor="#b0a898"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <Text style={styles.label}>Description</Text>
        <View style={styles.inputWrapper}>
          <View style={[styles.inputAccent, { height: 100 }]} />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Add more details..."
            placeholderTextColor="#b0a898"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
          />
        </View>

        <Text style={styles.label}>Initial Status</Text>
        <View style={styles.statusRow}>
          {STATUS_OPTIONS.map((option) => {
            const isActive = status === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.statusCard,
                  isActive && { backgroundColor: option.bg, borderColor: option.color },
                ]}
                onPress={() => setStatus(option.value)}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.statusCardDot,
                    { backgroundColor: isActive ? option.color : "#d0c8bc" },
                  ]}
                />
                <Text
                  style={[
                    styles.statusCardText,
                    isActive && { color: option.color, fontWeight: "700" },
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.85}>
          <View style={styles.saveButtonLeft}>
            <Ionicons name="checkmark" size={22} color="#c9d4a8" />
          </View>
          <Text style={styles.saveButtonText}>Save Task</Text>
          <View style={styles.saveButtonRight}>
            <Ionicons name="arrow-forward" size={18} color="#c9d4a8" />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.push("/tasks")}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#f2ede3" },
  container: { padding: 20, paddingBottom: 40 },
  label: {
    fontSize: 11,
    fontWeight: "800",
    color: "#8a9a70",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 8,
    marginTop: 20,
  },
  inputWrapper: {
    flexDirection: "row",
    backgroundColor: "#faf8f2",
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e0d8c8",
  },
  inputAccent: { width: 4, height: 52, backgroundColor: "#6b7c45" },
  input: { flex: 1, padding: 14, fontSize: 15, color: "#3a4a24" },
  textArea: { height: 100, textAlignVertical: "top" },
  statusRow: { flexDirection: "row", gap: 8 },
  statusCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#e0d8c8",
    backgroundColor: "#faf8f2",
    gap: 6,
  },
  statusCardDot: { width: 10, height: 10, borderRadius: 5 },
  statusCardText: { fontSize: 11, fontWeight: "600", color: "#9a8a7a", textAlign: "center" },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#6b7c45",
    borderRadius: 14,
    marginTop: 36,
    overflow: "hidden",
    shadowColor: "#4a5830",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 6,
  },
  saveButtonLeft: {
    width: 52,
    height: 54,
    backgroundColor: "#4a5830",
    justifyContent: "center",
    alignItems: "center",
  },
  saveButtonText: {
    flex: 1,
    textAlign: "center",
    color: "#f5f0e8",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  saveButtonRight: {
    width: 52,
    height: 54,
    backgroundColor: "#4a5830",
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: {
    marginTop: 14,
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#c9d4a8",
  },
  cancelButtonText: { color: "#6b7c45", fontWeight: "600", fontSize: 15 },
});
