import Feather from "@expo/vector-icons/Feather";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

import { ScreenHeader } from "@/components/ScreenHeader";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { isFirebaseConfigured } from "@/lib/firebase";
import { listScans } from "@/lib/scanHistory";
import { useAppStore } from "@/store/appStore";
import { fontFamily, palette, radius, space } from "@/constants/theme";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ProfileScreen() {
  const { user, logOut, changePassword, busy } = useAuth();
  const { profile, loading } = useUserProfile();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const displayName = profile?.name ?? user?.displayName ?? "—";
  // Without Firebase the app runs as a guest on this phone: no account, password or sign-out.
  const hasAccount = isFirebaseConfigured();
  const savedCount = useAppStore((st) => st.savedIds.length);
  const [roomCount, setRoomCount] = useState(0);
  useFocusEffect(
    useCallback(() => {
      let live = true;
      void listScans().then((list) => live && setRoomCount(list.length));
      return () => {
        live = false;
      };
    }, []),
  );
  const email = hasAccount
    ? (profile?.email ?? user?.email ?? "—")
    : "Saved on this phone only";
  const initials = displayName !== "—" ? getInitials(displayName) : "?";

  const onChangePassword = async () => {
    if (newPassword.length < 6) {
      Toast.show({
        type: "error",
        text1: "Password too short",
        text2: "Use at least 6 characters.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Mismatch",
        text2: "New passwords do not match.",
      });
      return;
    }
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      Toast.show({ type: "success", text1: "Password updated" });
    } catch {
      Toast.show({
        type: "error",
        text1: "Could not change password",
        text2: "Check your current password.",
      });
    }
  };

  const onSignOut = async () => {
    try {
      await logOut();
      router.replace("/login");
    } catch {
      Toast.show({ type: "error", text1: "Sign out failed" });
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={palette.sage} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title="Profile" borderless />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar + user info */}
        <View style={styles.heroCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.heroInfo}>
            <Text style={styles.heroName}>{displayName}</Text>
            <Text style={styles.heroEmail}>{email}</Text>
          </View>
        </View>

        {/* What's on this phone, each a way back in. */}
        <View style={styles.statsRow}>
          <Pressable
            accessibilityRole="button"
            style={styles.stat}
            onPress={() => router.push("/(tabs)")}
          >
            <Text style={styles.statNumber}>{roomCount}</Text>
            <Text style={styles.statLabel}>
              {roomCount === 1 ? "room scanned" : "rooms scanned"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            style={styles.stat}
            onPress={() => router.push("/(tabs)/saved")}
          >
            <Text style={styles.statNumber}>{savedCount}</Text>
            <Text style={styles.statLabel}>
              {savedCount === 1 ? "piece saved" : "pieces saved"}
            </Text>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          style={styles.scanAgain}
          onPress={() => router.push("/camera")}
        >
          <Feather name="maximize" size={18} color={palette.text} />
          <Text style={styles.scanAgainText}>Scan another room</Text>
        </Pressable>

        {/* Security section */}
        {hasAccount ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Feather name="lock" size={15} color={palette.textMuted} />
              <Text style={styles.sectionTitle}>Security</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Current password"
              placeholderTextColor={palette.textMuted}
              secureTextEntry
              value={currentPassword}
              onChangeText={setCurrentPassword}
            />
            <TextInput
              style={styles.input}
              placeholder="New password"
              placeholderTextColor={palette.textMuted}
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TextInput
              style={styles.input}
              placeholder="Confirm new password"
              placeholderTextColor={palette.textMuted}
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            <Pressable
              style={[styles.primary, busy && styles.disabled]}
              onPress={onChangePassword}
              disabled={busy}
            >
              <Text style={styles.primaryText}>Update password</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Sign out */}
        {hasAccount ? (
          <Pressable style={styles.signOut} onPress={onSignOut} disabled={busy}>
            <Feather
              name="log-out"
              size={16}
              color={palette.danger}
              style={{ marginRight: 8 }}
            />
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.bg,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: space.lg,
    paddingTop: space.sm,
    paddingBottom: space.xl * 2,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: palette.bg,
  },

  // Hero card
  heroCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: palette.elevated,
    borderRadius: radius.xl,
    padding: space.lg,
    marginBottom: space.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.borderSubtle,
    gap: space.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: palette.sageMuted,
    borderWidth: 1,
    borderColor: palette.sageBorder,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: {
    fontFamily: fontFamily.displayBold,
    fontSize: 24,
    color: palette.sageDeep,
    letterSpacing: 1,
  },
  heroInfo: {
    flex: 1,
  },
  heroName: {
    fontFamily: fontFamily.displaySemibold,
    fontSize: 26,
    color: palette.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  heroEmail: {
    fontFamily: fontFamily.sans,
    fontSize: 14,
    color: palette.textSecondary,
  },

  // Section card
  statsRow: { flexDirection: "row", gap: space.sm, marginBottom: space.sm },
  stat: {
    flex: 1,
    backgroundColor: palette.elevated,
    borderRadius: radius.lg,
    padding: space.md,
  },
  statNumber: {
    fontFamily: fontFamily.displayBold,
    fontSize: 32,
    color: palette.text,
  },
  statLabel: {
    fontFamily: fontFamily.sans,
    fontSize: 14,
    color: palette.textSecondary,
  },
  scanAgain: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.sm,
    backgroundColor: palette.redline,
    borderRadius: radius.lg,
    marginBottom: space.md,
  },
  scanAgainText: {
    fontFamily: fontFamily.sansBold,
    fontSize: 16,
    color: palette.text,
  },
  section: {
    backgroundColor: palette.elevated,
    borderRadius: radius.xl,
    padding: space.md,
    marginBottom: space.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.borderSubtle,
    gap: space.sm,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.xs,
    marginBottom: space.xs,
    paddingBottom: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.borderSubtle,
  },
  sectionTitle: {
    fontFamily: fontFamily.sansMedium,
    color: palette.textMuted,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },

  // Inputs
  input: {
    fontFamily: fontFamily.sans,
    backgroundColor: palette.surface,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: 13,
    fontSize: 15,
    color: palette.text,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.border,
  },
  primary: {
    backgroundColor: palette.text,
    paddingVertical: 15,
    borderRadius: radius.sm,
    alignItems: "center",
    marginTop: space.xs,
  },
  primaryText: {
    fontFamily: fontFamily.sansSemiBold,
    color: palette.bg,
    fontSize: 15,
    letterSpacing: 0.2,
  },
  disabled: {
    opacity: 0.5,
  },

  // Sign out
  signOut: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(196, 122, 106, 0.25)",
    backgroundColor: palette.dangerBg,
  },
  signOutText: {
    fontFamily: fontFamily.sansSemiBold,
    color: palette.danger,
    fontSize: 15,
  },
});
