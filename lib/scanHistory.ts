import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";

/**
 * The rooms someone has scanned, kept on the phone: a copy of the photo and what was found.
 * Home lists them as "Your rooms" so a scan can be reopened instead of disappearing.
 */
export type Scan = {
  id: string;
  /** file:// URI of the photo copy in app storage, or null if copying failed. */
  photoUri: string | null;
  /** Detected furniture types, the most confident first. */
  types: string[];
  /** Confidence of the first type, 0 to 1. */
  confidence: number;
  scannedAtMs: number;
};

const KEY = "interio.scans.v1";
const MAX_SCANS = 20;
const DIR = `${FileSystem.documentDirectory ?? ""}scans/`;

function isScan(x: unknown): x is Scan {
  const s = x as Scan;
  return (
    typeof s === "object" &&
    s !== null &&
    typeof s.id === "string" &&
    Array.isArray(s.types) &&
    s.types.every((t) => typeof t === "string") &&
    typeof s.confidence === "number" &&
    typeof s.scannedAtMs === "number" &&
    (s.photoUri === null || typeof s.photoUri === "string")
  );
}

export async function listScans(): Promise<Scan[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isScan) : [];
  } catch {
    return [];
  }
}

/** Newest first, capped at MAX_SCANS. Photos of scans that fall off the end are deleted. */
export function addToList(list: Scan[], scan: Scan): { kept: Scan[]; dropped: Scan[] } {
  const all = [scan, ...list.filter((s) => s.id !== scan.id)];
  return { kept: all.slice(0, MAX_SCANS), dropped: all.slice(MAX_SCANS) };
}

export async function addScan(input: {
  photoUri: string | null;
  types: string[];
  confidence: number;
}): Promise<Scan> {
  const id = `${Date.now()}`;
  let photoUri: string | null = null;
  if (input.photoUri && FileSystem.documentDirectory) {
    try {
      await FileSystem.makeDirectoryAsync(DIR, { intermediates: true });
      const to = `${DIR}${id}.jpg`;
      await FileSystem.copyAsync({ from: input.photoUri, to });
      photoUri = to;
    } catch {
      photoUri = null;
    }
  }
  const scan: Scan = {
    id,
    photoUri,
    types: input.types,
    confidence: input.confidence,
    scannedAtMs: Date.now(),
  };
  const { kept, dropped } = addToList(await listScans(), scan);
  await AsyncStorage.setItem(KEY, JSON.stringify(kept));
  for (const s of dropped) {
    if (s.photoUri) void FileSystem.deleteAsync(s.photoUri, { idempotent: true });
  }
  return scan;
}

export async function removeScan(id: string): Promise<void> {
  const list = await listScans();
  const gone = list.find((s) => s.id === id);
  await AsyncStorage.setItem(KEY, JSON.stringify(list.filter((s) => s.id !== id)));
  if (gone?.photoUri) void FileSystem.deleteAsync(gone.photoUri, { idempotent: true });
}

export async function getScan(id: string): Promise<Scan | null> {
  return (await listScans()).find((s) => s.id === id) ?? null;
}
