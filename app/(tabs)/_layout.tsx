import Feather from "@expo/vector-icons/Feather";
import { Redirect, Tabs } from "expo-router";
import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { FavouritesSync } from "@/components/FavouritesSync";
import { useAuthSession } from "@/contexts/AuthContext";
import { fontFamily, palette } from "@/constants/theme";

function TabIcon({
  name,
  color,
  focused,
}: {
  name: React.ComponentProps<typeof Feather>["name"];
  color: string;
  focused: boolean;
}) {
  return (
    <View style={styles.tabIconWrap}>
      {focused ? (
        <View style={styles.activeIndicator} />
      ) : (
        <View style={styles.activeSpacer} />
      )}
      <Feather name={name} size={20} color={color} />
    </View>
  );
}

export default function TabLayout() {
  const { user, initializing } = useAuthSession();

  if (initializing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={palette.sage} />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  return (
    <>
      <FavouritesSync />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: palette.text,
          tabBarInactiveTintColor: palette.textMuted,
          tabBarStyle: {
            backgroundColor: palette.elevated,
            borderTopColor: palette.borderSubtle,
            borderTopWidth: StyleSheet.hairlineWidth,
            height: 68,
            paddingBottom: 10,
            paddingTop: 0,
            elevation: 0,
          },
          tabBarLabelStyle: {
            fontFamily: fontFamily.sansMedium,
            fontSize: 12,
            marginTop: 2,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, focused }) => (
              <TabIcon name="home" color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="saved"
          options={{
            title: "Saved",
            tabBarIcon: ({ color, focused }) => (
              <TabIcon name="heart" color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="camera"
          options={{
            // Scanning is a tab like the others. A floating button over the bar hid
            // the labels next to it and fought the thumb for the same spot.
            title: "Scan",
            tabBarIcon: ({ color, focused }) => (
              <TabIcon name="camera" color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="ar"
          options={{
            title: "AR",
            // Let the live camera own the vertical budget
            tabBarStyle: { display: "none" },
            tabBarIcon: ({ color, focused }) => (
              <TabIcon name="box" color={color} focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, focused }) => (
              <TabIcon name="user" color={color} focused={focused} />
            ),
          }}
        />
      </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: palette.bg,
  },

  tabIconWrap: {
    alignItems: "center",
    gap: 3,
  },
  // The redline over the active tab, like a mark on a drawing.
  activeIndicator: {
    width: 20,
    height: 2,
    marginBottom: 6,
    backgroundColor: palette.redline,
  },
  activeSpacer: {
    width: 20,
    height: 2,
    marginBottom: 6,
  },
});
