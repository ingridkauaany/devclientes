import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from "firebase/auth";
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

const AuthContext = createContext(null);

const PALETTE = ["#1E3A6B", "#2F5FA8", "#4CAF6D", "#8E5FD1", "#D97757", "#3A9BA5"];
const randomColor = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const snap = await getDoc(doc(db, "users", firebaseUser.uid));
        setProfile(snap.exists() ? snap.data() : null);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  async function register(name, email, password) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    const avatarColor = randomColor();
    await setDoc(doc(db, "users", cred.user.uid), {
      name,
      email,
      avatarColor,
      createdAt: serverTimestamp(),
    });
    setProfile({ name, email, avatarColor });
    return cred.user;
  }

  async function login(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  }

  async function logout() {
    await signOut(auth);
  }

  async function resetPassword(email) {
    await sendPasswordResetEmail(auth, email);
  }

  async function updateUserProfile(name) {
    await updateProfile(auth.currentUser, { displayName: name });
    await updateDoc(doc(db, "users", auth.currentUser.uid), { name });
    setProfile((p) => ({ ...p, name }));
  }

  async function updateProfilePhoto(photoDataUrl) {
    await updateDoc(doc(db, "users", auth.currentUser.uid), { photoUrl: photoDataUrl });
    setProfile((p) => ({ ...p, photoUrl: photoDataUrl }));
  }

  async function removeProfilePhoto() {
    await updateDoc(doc(db, "users", auth.currentUser.uid), { photoUrl: null });
    setProfile((p) => ({ ...p, photoUrl: null }));
  }

  async function changePassword(currentPassword, newPassword) {
    const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
    await reauthenticateWithCredential(auth.currentUser, credential);
    await updatePassword(auth.currentUser, newPassword);
  }

  const value = {
    user,
    profile,
    loading,
    register,
    login,
    logout,
    resetPassword,
    updateUserProfile,
    updateProfilePhoto,
    removeProfilePhoto,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
