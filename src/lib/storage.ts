import type { EvrakDocument, SchoolProfile } from "../types/document";
import { createSampleDocument } from "./templates";

export const ACTIVE_DOC_KEY = "bozkiredu-evrak-active-v1";
export const DRAFTS_FALLBACK_KEY = "bozkiredu-evrak-drafts-v1";
export const SCHOOL_PROFILE_KEY = "bozkiredu-evrak-school-profile-v1";
const DB_NAME = "bozkiredu-evrak-db";
const DB_VERSION = 1;
const STORE_NAME = "drafts";

function hasIndexedDb(): boolean {
  return typeof indexedDB !== "undefined" && indexedDB !== null;
}

function openDraftsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!hasIndexedDb()) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
  });
}

function sortByNewest(docs: EvrakDocument[]): EvrakDocument[] {
  return [...docs].sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
}

function readLocalFallbackDrafts(): EvrakDocument[] {
  try {
    const raw = localStorage.getItem(DRAFTS_FALLBACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sortByNewest(parsed.filter((item) => item && typeof item.id === "string"));
  } catch {
    return [];
  }
}

function writeLocalFallbackDrafts(docs: EvrakDocument[]): void {
  try {
    localStorage.setItem(DRAFTS_FALLBACK_KEY, JSON.stringify(sortByNewest(docs)));
  } catch {
    // ignore quota errors
  }
}

export function loadActiveDocument(): EvrakDocument {
  try {
    const raw = localStorage.getItem(ACTIVE_DOC_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<EvrakDocument>;
      if (parsed && parsed.templateId && Array.isArray(parsed.agenda)) {
        const base = createSampleDocument(parsed.templateId);
        return {
          ...base,
          ...parsed,
          agenda: Array.isArray(parsed.agenda) ? parsed.agenda : base.agenda,
          decisions: Array.isArray(parsed.decisions) ? parsed.decisions : base.decisions,
          rubricCriteria: Array.isArray(parsed.rubricCriteria)
            ? parsed.rubricCriteria
            : base.rubricCriteria,
          participants: Array.isArray(parsed.participants)
            ? parsed.participants
            : base.participants,
          examAnalysis: parsed.examAnalysis ?? base.examAnalysis,
          ek5Data: parsed.ek5Data ?? base.ek5Data,
          kesimData: parsed.kesimData ?? base.kesimData,
        };
      }
    }
  } catch {
    // fallback to sample
  }
  return createSampleDocument("zumre");
}

export function saveActiveDocument(doc: EvrakDocument): void {
  try {
    localStorage.setItem(ACTIVE_DOC_KEY, JSON.stringify(doc));
  } catch {
    // ignore storage errors
  }
}

export function loadSchoolProfile(): SchoolProfile | null {
  try {
    const raw = localStorage.getItem(SCHOOL_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SchoolProfile>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      authorityHeader: typeof parsed.authorityHeader === "string" ? parsed.authorityHeader : "",
      schoolName: typeof parsed.schoolName === "string" ? parsed.schoolName : "",
      principalName: typeof parsed.principalName === "string" ? parsed.principalName : "",
      principalTitle: typeof parsed.principalTitle === "string" ? parsed.principalTitle : "Okul Müdürü",
    };
  } catch {
    return null;
  }
}

export function saveSchoolProfile(profile: SchoolProfile): void {
  try {
    localStorage.setItem(SCHOOL_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function clearSchoolProfile(): void {
  try {
    localStorage.removeItem(SCHOOL_PROFILE_KEY);
  } catch {
    // ignore storage errors
  }
}

export async function listSavedDrafts(): Promise<EvrakDocument[]> {
  if (!hasIndexedDb()) {
    return readLocalFallbackDrafts();
  }
  try {
    const db = await openDraftsDb();
    const docs = await new Promise<EvrakDocument[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as EvrakDocument[]) ?? []);
      req.onerror = () => reject(req.error ?? new Error("IndexedDB read failed"));
    });
    db.close();
    const sorted = sortByNewest(docs);
    if (sorted.length > 0) {
      writeLocalFallbackDrafts(sorted);
      return sorted;
    }
    return readLocalFallbackDrafts();
  } catch {
    return readLocalFallbackDrafts();
  }
}

export async function saveDraftToStore(doc: EvrakDocument): Promise<EvrakDocument[]> {
  const stamped: EvrakDocument = {
    ...doc,
    updatedAt: new Date().toISOString(),
  };

  const localDrafts = readLocalFallbackDrafts().filter((item) => item.id !== stamped.id);
  const nextLocal = sortByNewest([stamped, ...localDrafts]);
  writeLocalFallbackDrafts(nextLocal);

  if (!hasIndexedDb()) {
    return nextLocal;
  }

  try {
    const db = await openDraftsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(stamped);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB write failed"));
    });
    db.close();
    return await listSavedDrafts();
  } catch {
    return nextLocal;
  }
}

export async function deleteDraftFromStore(id: string): Promise<EvrakDocument[]> {
  const nextLocal = readLocalFallbackDrafts().filter((item) => item.id !== id);
  writeLocalFallbackDrafts(nextLocal);

  if (!hasIndexedDb()) {
    return nextLocal;
  }

  try {
    const db = await openDraftsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB delete failed"));
    });
    db.close();
    return await listSavedDrafts();
  } catch {
    return nextLocal;
  }
}

export async function mergeDraftsIntoStore(docs: EvrakDocument[]): Promise<EvrakDocument[]> {
  const existing = await listSavedDrafts();
  const byId = new Map<string, EvrakDocument>();
  for (const item of existing) {
    byId.set(item.id, item);
  }
  for (const incoming of docs) {
    byId.set(incoming.id, incoming);
  }
  const merged = sortByNewest(Array.from(byId.values()));
  writeLocalFallbackDrafts(merged);

  if (!hasIndexedDb()) {
    return merged;
  }

  try {
    const db = await openDraftsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      for (const doc of merged) {
        store.put(doc);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("IndexedDB merge failed"));
    });
    db.close();
    return merged;
  } catch {
    return merged;
  }
}

export function getStorageLabel(): string {
  return hasIndexedDb() ? "IndexedDB · localStorage" : "localStorage";
}
