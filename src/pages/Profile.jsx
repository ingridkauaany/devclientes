import { useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import { Save, KeyRound, Camera, Trash2, Loader2 } from "lucide-react";
import Topbar from "../components/Topbar";
import { useAuth } from "../context/AuthContext";
import AnimatedCheck from "../components/AnimatedCheck";
import { fileToCompressedDataUrl } from "../lib/image";

export default function Profile() {
  const { openSidebar } = useOutletContext();
  const { user, profile, updateUserProfile, updateProfilePhoto, removeProfilePhoto, changePassword } = useAuth();

  const [name, setName] = useState(profile?.name || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const fileInputRef = useRef(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      await updateUserProfile(name);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setPhotoError("");
    setUploadingPhoto(true);
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      await updateProfilePhoto(dataUrl);
    } catch (err) {
      setPhotoError(err.message || "Não foi possível atualizar a foto.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleRemovePhoto() {
    setPhotoError("");
    setUploadingPhoto(true);
    try {
      await removeProfilePhoto();
    } catch (err) {
      setPhotoError("Não foi possível remover a foto.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordError("");
    setPasswordSaved(false);
    if (newPassword.length < 6) {
      setPasswordError("A nova senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    setSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setPasswordSaved(true);
      setTimeout(() => setPasswordSaved(false), 2500);
    } catch (err) {
      setPasswordError(
        err.code === "auth/invalid-credential" || err.code === "auth/wrong-password"
          ? "Senha atual incorreta."
          : "Não foi possível trocar a senha. Tente novamente."
      );
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <>
      <Topbar title="Perfil" subtitle="Suas informações de conta" onMenuClick={openSidebar} />
      <main className="px-5 md:px-8 pb-10 space-y-5 max-w-xl">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
          <div className="flex items-center gap-4 mb-2">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPhoto}
                className="group relative w-16 h-16 rounded-full overflow-hidden flex items-center justify-center text-lg font-semibold text-white focus:outline-none focus:ring-2 focus:ring-navy-500 focus:ring-offset-2"
                style={{ backgroundColor: profile?.avatarColor || "#2F5FA8" }}
                title="Alterar foto de perfil"
              >
                {profile?.photoUrl ? (
                  <img src={profile.photoUrl} alt="Foto de perfil" className="w-full h-full object-cover" />
                ) : (
                  (profile?.name || user?.email || "?").charAt(0).toUpperCase()
                )}
                <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  {uploadingPhoto ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoChange}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium">{profile?.name}</p>
              <p className="text-sm text-ink-lightMuted dark:text-ink-darkMuted">{user?.email}</p>
              <div className="flex items-center gap-3 mt-1.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingPhoto}
                  className="text-xs font-medium text-navy-500 hover:underline"
                >
                  Alterar foto
                </button>
                {profile?.photoUrl && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    disabled={uploadingPhoto}
                    className="text-xs font-medium text-brand-coral hover:underline flex items-center gap-1"
                  >
                    <Trash2 size={12} />
                    Remover
                  </button>
                )}
              </div>
            </div>
          </div>
          {photoError && (
            <p className="text-sm text-brand-coral bg-brand-coral/10 rounded-lg px-3 py-2 mb-4">{photoError}</p>
          )}
          <div className="mb-6" />

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="label">Nome</label>
              <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="flex items-center gap-3">
              <button type="submit" disabled={savingProfile} className="btn-primary flex items-center gap-2">
                <Save size={17} />
                {savingProfile ? "Salvando..." : "Salvar alterações"}
              </button>
              {profileSaved && <span className="text-brand-green"><AnimatedCheck size={22} /></span>}
            </div>
          </form>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
          <h2 className="font-display font-bold mb-4">Alterar senha</h2>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="label">Senha atual</label>
              <input type="password" required className="input-field" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
            </div>
            <div>
              <label className="label">Nova senha</label>
              <input type="password" required minLength={6} className="input-field" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </div>
            {passwordError && <p className="text-sm text-brand-coral bg-brand-coral/10 rounded-lg px-3 py-2">{passwordError}</p>}
            <div className="flex items-center gap-3">
              <button type="submit" disabled={savingPassword} className="btn-primary flex items-center gap-2">
                <KeyRound size={17} />
                {savingPassword ? "Alterando..." : "Alterar senha"}
              </button>
              {passwordSaved && <span className="text-brand-green"><AnimatedCheck size={22} /></span>}
            </div>
          </form>
        </motion.div>
      </main>
    </>
  );
}
