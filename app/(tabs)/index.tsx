import React, { useCallback, useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { router, useFocusEffect } from "expo-router";

import { SearchBar } from "@/components/SearchBar";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  INSPIRATION_DATA,
  type InspirationItem,
} from "@/constants/inspirationData";
import {
  colorForFurniture,
  fontFamily,
  palette,
  radius,
  space,
} from "@/constants/theme";
import { listScans, type Scan } from "@/lib/scanHistory";
import { StatusBar } from "expo-status-bar";

const SCREEN_W = Dimensions.get("window").width;
const CARD_GAP = 12;
/** FlatList already pads CARD_GAP; cards share one gap between columns */
const CARD_W = (SCREEN_W - CARD_GAP * 3) / 2;
/** 4:5 — large enough to read as rooms, not stubby strips */
const CARD_H = Math.round(CARD_W * (5 / 4));
const HERO_W = SCREEN_W - CARD_GAP * 2;
/** Featured tile — tall enough to showcase a full room */
const HERO_H = Math.round(HERO_W * 1.05);

const CATEGORIES: { label: string; value: string }[] = [
  { label: "All", value: "" },
  { label: "Living", value: "living_room" },
  { label: "Bedroom", value: "bedroom" },
  { label: "Kitchen", value: "kitchen" },
  { label: "Dining", value: "dining" },
  { label: "Bathroom", value: "bathroom" },
  { label: "Office", value: "home_office" },
];

function CategoryChips({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (v: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipsRow}
    >
      {CATEGORIES.map((cat) => (
        <Pressable
          key={cat.value}
          style={[styles.chip, active === cat.value && styles.chipActive]}
          onPress={() => onSelect(cat.value)}
        >
          <Text
            style={[
              styles.chipText,
              active === cat.value && styles.chipTextActive,
            ]}
          >
            {cat.label}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

/** Full-bleed featured space — photography leads, type sits quietly. */
function HeroCard({
  item,
  onOpen,
}: {
  item: InspirationItem;
  onOpen: () => void;
}) {
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={`${item.label}, ${item.style}`}
      style={[styles.hero, { width: HERO_W, height: HERO_H }]}
    >
      <Image
        source={item.image}
        style={{ width: HERO_W, height: HERO_H }}
        resizeMode="cover"
      />
      <View style={styles.heroOverlay} />
      <View style={styles.heroMeta}>
        <Text style={styles.heroStyle}>{item.style}</Text>
        <Text style={styles.heroLabel} numberOfLines={2}>
          {item.label}
        </Text>
      </View>
    </Pressable>
  );
}

/** Grid tile — short 3:2 frames so rooms read as photos, not skyscrapers. */
function InspirationCard({
  item,
  onOpen,
}: {
  item: InspirationItem;
  onOpen: () => void;
}) {
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={`${item.label}, ${item.style}`}
      style={[styles.card, { width: CARD_W, height: CARD_H }]}
    >
      <Image
        source={item.image}
        style={{ width: CARD_W, height: CARD_H }}
        resizeMode="cover"
      />
      <View style={styles.cardOverlay} />
      <View style={styles.cardMeta}>
        <Text style={styles.cardStyle}>{item.style}</Text>
        <Text style={styles.cardLabel} numberOfLines={2}>
          {item.label}
        </Text>
      </View>
    </Pressable>
  );
}

/** A room the person scanned: their photo, what was found, and a way back into the result. */
function RoomCard({ scan }: { scan: Scan }) {
  const date = new Date(scan.scannedAtMs).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
  const title = scan.types
    .slice(0, 2)
    .map((t, i) => (i === 0 ? t[0].toUpperCase() + t.slice(1) : t))
    .join(" and ");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${scan.types.length} found, ${date}`}
      onPress={() =>
        router.push({
          pathname: "/post-scan",
          params: {
            detectedType: scan.types[0],
            confidence: String(scan.confidence),
            allTypes: scan.types.join(","),
            scanId: scan.id,
          },
        })
      }
      style={styles.roomCard}
    >
      <View style={styles.roomPhoto}>
        {scan.photoUri ? (
          <Image
            source={{ uri: scan.photoUri }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
        ) : null}
        <View style={styles.roomTags}>
          {scan.types.slice(0, 3).map((t) => (
            <View
              key={t}
              style={[
                styles.roomTag,
                { backgroundColor: colorForFurniture(t) },
              ]}
            >
              <Text style={styles.roomTagText}>{t}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.roomMeta}>
        <Text style={styles.roomTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.roomSub}>
          {scan.types.length} found · {date}
        </Text>
      </View>
    </Pressable>
  );
}

const SHEET_W = Math.min(Dimensions.get("window").width, 560);

/** A space opened from the feed: the photo at full width, what it is, and the way to try it at home. */
function SpaceSheet({
  item,
  onClose,
}: {
  item: InspirationItem | null;
  onClose: () => void;
}) {
  return (
    <Modal
      visible={item !== null}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.sheetRoot}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Close"
        />
        {item ? (
          <View style={styles.sheet}>
            <Image
              source={item.image}
              style={{ width: SHEET_W, height: Math.round(SHEET_W * 0.75) }}
              resizeMode="cover"
            />
            <View style={styles.sheetBody}>
              <Text style={styles.sheetStyle}>{item.style}</Text>
              <Text style={styles.sheetTitle}>{item.label}</Text>
              {item.tags.length ? (
                <Text style={styles.sheetTags}>{item.tags.join(" · ")}</Text>
              ) : null}
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  onClose();
                  router.push("/camera");
                }}
                style={({ pressed }) => [
                  styles.scanBar,
                  pressed && styles.scanPressed,
                ]}
              >
                <Text style={styles.scanTitle}>Scan your room</Text>
                <Text style={styles.scanHint}>try this look →</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={onClose}
                style={styles.sheetClose}
              >
                <Text style={styles.sheetCloseText}>Close</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [open, setOpen] = useState<InspirationItem | null>(null);
  const [scans, setScans] = useState<Scan[]>([]);
  // Reload when Home comes back into view, so a scan just taken is listed.
  useFocusEffect(
    useCallback(() => {
      let live = true;
      void listScans().then((list) => live && setScans(list));
      return () => {
        live = false;
      };
    }, []),
  );
  const debounced = useDebouncedValue(query, 300);

  const feed = useMemo(() => {
    let list = [...INSPIRATION_DATA];
    if (activeCategory) {
      list = list.filter((item) => item.category === activeCategory);
    }
    const q = debounced.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.style.toLowerCase().includes(q) ||
          item.category.toLowerCase().replace("_", " ").includes(q) ||
          item.tags.some((t) => t.includes(q)),
      );
    }
    return list;
  }, [activeCategory, debounced]);

  const heroItem = feed[0] ?? null;
  const gridItems = feed.slice(1);

  const ListHeader = (
    <>
      <View
        style={[
          styles.brandBlock,
          { paddingTop: Math.max(insets.top, 0) + 28 },
        ]}
      >
        <Text style={styles.wordmark}>interio</Text>
        <Text style={styles.brandTitle}>What's in your room?</Text>
      </View>

      {/* The scan is what the app is for, so it comes before the browsing. */}
      <View style={styles.scanBlock}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Scan a room"
          accessibilityHint="Opens the camera"
          onPress={() => router.push("/camera")}
          style={({ pressed }) => [
            styles.scanBar,
            pressed && styles.scanPressed,
          ]}
        >
          <View style={styles.scanIcon}>
            <Feather name="maximize" size={20} color={palette.text} />
          </View>
          <View style={styles.scanCopy}>
            <Text style={styles.scanTitle}>Scan a room</Text>
            <Text style={styles.scanHint}>Point, shoot, see what it finds</Text>
          </View>
          <Feather name="chevron-right" size={20} color={palette.white} />
        </Pressable>
      </View>

      {scans.length > 0 ? (
        <View style={styles.roomsBlock}>
          <View style={styles.sectionHeaderTight}>
            <Text style={styles.sectionTitle}>Your rooms</Text>
            <Text style={styles.sectionCount}>{scans.length} scanned</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.roomsRow}
          >
            {scans.map((scan) => (
              <RoomCard key={scan.id} scan={scan} />
            ))}
          </ScrollView>
        </View>
      ) : null}

      <SearchBar value={query} onChangeText={setQuery} />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Ideas</Text>
        <Text style={styles.sectionCount}>
          {feed.length} {feed.length === 1 ? "space" : "spaces"}
        </Text>
      </View>

      <CategoryChips active={activeCategory} onSelect={setActiveCategory} />

      {heroItem && (
        <HeroCard item={heroItem} onOpen={() => setOpen(heroItem)} />
      )}

      {gridItems.length > 0 && (
        <View style={styles.gridHeader}>
          <Text style={styles.gridHeaderText}>More spaces</Text>
        </View>
      )}
    </>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" backgroundColor={palette.bg} />
      <FlatList
        data={gridItems}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          !heroItem ? (
            <Text style={styles.empty}>No spaces match your search.</Text>
          ) : null
        }
        renderItem={({ item }) => (
          <InspirationCard item={item} onOpen={() => setOpen(item)} />
        )}
      />
      <SpaceSheet item={open} onClose={() => setOpen(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  sheetRoot: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: palette.overlay,
  },
  sheet: {
    backgroundColor: palette.bg,
    paddingBottom: space.lg,
    width: SHEET_W,
    alignSelf: "center",
  },
  sheetBody: { padding: space.md + 2, gap: space.sm },
  sheetStyle: {
    fontFamily: fontFamily.mono,
    fontSize: 13,
    color: palette.textSecondary,
  },
  sheetTitle: {
    fontFamily: fontFamily.displayBold,
    fontSize: 26,
    lineHeight: 30,
    color: palette.text,
  },
  sheetTags: {
    fontFamily: fontFamily.sans,
    fontSize: 14,
    lineHeight: 20,
    color: palette.textSecondary,
  },
  sheetClose: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  sheetCloseText: {
    fontFamily: fontFamily.sansMedium,
    fontSize: 16,
    color: palette.text,
  },
  container: {
    flex: 1,
    backgroundColor: palette.bg,
  },

  brandBlock: {
    paddingHorizontal: space.md + 2,
    paddingBottom: space.sm,
  },
  wordmark: {
    fontFamily: fontFamily.displayBold,
    fontSize: 22,
    color: palette.text,
    letterSpacing: -0.4,
    marginBottom: space.md,
  },
  brandTitle: {
    fontFamily: fontFamily.displayBold,
    fontSize: 32,
    color: palette.text,
    letterSpacing: -0.6,
    lineHeight: 36,
  },
  scanBlock: {
    marginHorizontal: space.md + 2,
    marginTop: space.md,
    marginBottom: space.lg,
  },
  scanBar: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: space.md,
    backgroundColor: palette.text,
    borderRadius: radius.lg,
  },
  scanPressed: { opacity: 0.85 },
  scanIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: palette.redline,
    alignItems: "center",
    justifyContent: "center",
  },
  scanCopy: { flex: 1 },
  scanTitle: {
    fontFamily: fontFamily.displayBold,
    fontSize: 18,
    color: palette.white,
  },
  scanHint: {
    fontFamily: fontFamily.sans,
    fontSize: 14,
    color: "#c5ccd3",
  },
  roomsBlock: { marginBottom: space.lg },
  sectionHeaderTight: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingHorizontal: space.md + 2,
    marginBottom: space.sm,
  },
  roomsRow: { paddingHorizontal: space.md + 2, gap: space.sm + 2 },
  roomCard: {
    width: 230,
    backgroundColor: palette.elevated,
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  roomPhoto: { height: 140, backgroundColor: palette.surface2 },
  roomTags: {
    position: "absolute",
    left: 10,
    bottom: 10,
    right: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  roomTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  roomTagText: {
    fontFamily: fontFamily.sansBold,
    fontSize: 12,
    color: palette.text,
    textTransform: "capitalize",
  },
  roomMeta: { padding: space.sm + 2 },
  roomTitle: {
    fontFamily: fontFamily.displaySemibold,
    fontSize: 16,
    color: palette.text,
  },
  roomSub: {
    fontFamily: fontFamily.sans,
    fontSize: 14,
    color: palette.textSecondary,
    marginTop: 2,
  },

  list: {
    paddingHorizontal: CARD_GAP,
    paddingBottom: space.xl + 16,
  },
  row: {
    gap: CARD_GAP,
    marginBottom: CARD_GAP,
  },

  hero: {
    marginBottom: CARD_GAP + 4,
    borderRadius: radius.sm,
    overflow: "hidden",
    backgroundColor: palette.surface2,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    top: undefined,
    // Tall and dark enough that a two-line title stays readable over a light room.
    height: "45%",
    backgroundColor: "rgba(28, 25, 22, 0.58)",
  },
  heroMeta: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 22,
  },
  heroStyle: {
    fontFamily: fontFamily.sansMedium,
    color: "rgba(255, 255, 255, 0.72)",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.6,
    marginBottom: 6,
  },
  heroLabel: {
    fontFamily: fontFamily.displaySemibold,
    color: palette.white,
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.3,
  },

  card: {
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: palette.surface2,
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  cardOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "45%",
    backgroundColor: "rgba(28, 25, 22, 0.55)",
  },
  cardMeta: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 12,
    paddingBottom: 10,
    paddingTop: 8,
  },
  cardStyle: {
    fontFamily: fontFamily.sansMedium,
    color: "rgba(255, 255, 255, 0.68)",
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  cardLabel: {
    fontFamily: fontFamily.displaySemibold,
    color: palette.white,
    fontSize: 15,
    lineHeight: 18,
    letterSpacing: -0.2,
  },

  gridHeader: {
    paddingHorizontal: CARD_GAP + 2,
    paddingBottom: CARD_GAP,
    paddingTop: 8,
  },
  gridHeaderText: {
    fontFamily: fontFamily.sansMedium,
    color: palette.textSecondary,
    fontSize: 14,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: space.md + 2,
    paddingTop: space.md,
    paddingBottom: space.sm,
  },
  sectionTitle: {
    fontFamily: fontFamily.displaySemibold,
    fontSize: 32,
    color: palette.text,
    letterSpacing: -0.4,
  },
  sectionCount: {
    fontFamily: fontFamily.sans,
    color: palette.textMuted,
    fontSize: 13,
    marginBottom: 6,
  },

  chipsRow: {
    paddingHorizontal: space.md,
    paddingBottom: space.md,
    gap: 8,
    flexDirection: "row",
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.sm,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: palette.border,
  },
  chipActive: {
    backgroundColor: palette.text,
    borderColor: palette.text,
  },
  chipText: {
    fontFamily: fontFamily.sansMedium,
    color: palette.textSecondary,
    fontSize: 13,
  },
  chipTextActive: {
    color: palette.bg,
  },

  empty: {
    fontFamily: fontFamily.sans,
    color: palette.textMuted,
    textAlign: "center",
    marginTop: 56,
    paddingHorizontal: space.lg,
    fontSize: 15,
    lineHeight: 22,
  },
});
