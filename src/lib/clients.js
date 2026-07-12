import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

const clientsCol = collection(db, "clients");

export async function listClients() {
  const q = query(clientsCol, orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getClient(id) {
  const snap = await getDoc(doc(db, "clients", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function createClient(data, authorId) {
  const ref = await addDoc(clientsCol, {
    ...data,
    createdBy: authorId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateClient(id, data) {
  await updateDoc(doc(db, "clients", id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteClient(id) {
  await deleteDoc(doc(db, "clients", id));
}

export async function listHistory(clientId) {
  const col = collection(db, "clients", clientId, "history");
  const q = query(col, orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addHistoryEntry(clientId, note, authorId, authorName) {
  const col = collection(db, "clients", clientId, "history");
  await addDoc(col, {
    note,
    createdBy: authorId,
    authorName,
    createdAt: serverTimestamp(),
  });
}
