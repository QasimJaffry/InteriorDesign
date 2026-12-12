jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("expo-file-system", () => ({
  documentDirectory: "file:///docs/",
  makeDirectoryAsync: jest.fn(async () => undefined),
  copyAsync: jest.fn(async () => undefined),
  deleteAsync: jest.fn(async () => undefined),
}));

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";

import { addScan, addToList, getScan, listScans, removeScan, type Scan } from "../scanHistory";

const scan = (id: string): Scan => ({
  id,
  photoUri: null,
  types: ["sofa"],
  confidence: 0.8,
  scannedAtMs: Number(id),
});

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
});

describe("scan history", () => {
  it("puts the newest scan first and caps the list at 20", () => {
    const list = Array.from({ length: 20 }, (_, i) => scan(String(i)));
    const { kept, dropped } = addToList(list, scan("new"));
    expect(kept).toHaveLength(20);
    expect(kept[0].id).toBe("new");
    expect(dropped.map((s) => s.id)).toEqual(["19"]);
  });

  it("copies the photo into app storage and lists the scan", async () => {
    const saved = await addScan({ photoUri: "file:///tmp/p.jpg", types: ["sofa", "lamp"], confidence: 0.82 });
    expect(FileSystem.copyAsync).toHaveBeenCalledWith({
      from: "file:///tmp/p.jpg",
      to: `file:///docs/scans/${saved.id}.jpg`,
    });
    expect(await listScans()).toEqual([saved]);
    expect(await getScan(saved.id)).toEqual(saved);
  });

  it("still saves the scan when the photo copy fails", async () => {
    (FileSystem.copyAsync as jest.Mock).mockRejectedValueOnce(new Error("disk full"));
    const saved = await addScan({ photoUri: "file:///tmp/p.jpg", types: ["chair"], confidence: 0.5 });
    expect(saved.photoUri).toBeNull();
    expect(await listScans()).toHaveLength(1);
  });

  it("removes a scan and its photo", async () => {
    const saved = await addScan({ photoUri: "file:///tmp/p.jpg", types: ["rug"], confidence: 0.7 });
    await removeScan(saved.id);
    expect(await listScans()).toEqual([]);
    expect(FileSystem.deleteAsync).toHaveBeenCalledWith(saved.photoUri, { idempotent: true });
  });

  it("ignores stored data that isn't a scan list", async () => {
    await AsyncStorage.setItem("interio.scans.v1", JSON.stringify([{ id: 1 }, "x", scan("5")]));
    expect((await listScans()).map((s) => s.id)).toEqual(["5"]);
    await AsyncStorage.setItem("interio.scans.v1", "not json");
    expect(await listScans()).toEqual([]);
  });
});
