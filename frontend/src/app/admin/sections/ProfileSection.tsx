import { useState, useRef, useEffect } from "react";
import type { ProfileForm } from "../types";

type Props = {
  form: ProfileForm;
  hasProfile: boolean;
  submitting: boolean;
  onChange: (field: keyof ProfileForm, value: string) => void;
  onSave: () => Promise<boolean>;
  onDelete: () => void;
  onUploadFile?: (file: File) => Promise<string>;
};

export function ProfileSection({ form, hasProfile, submitting, onChange, onSave, onDelete, onUploadFile }: Props) {
  const [isEditing, setIsEditing] = useState(!hasProfile);
  const [formOpen, setFormOpen] = useState(!hasProfile);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingResumePhoto, setUploadingResumePhoto] = useState(false);
  const [uploadingDocument, setUploadingDocument] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const resumePhotoInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsEditing(!hasProfile);
    setFormOpen(!hasProfile);
  }, [hasProfile]);

  const handleAvatarFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !onUploadFile) return;

    try {
      setUploadingAvatar(true);
      const url = await onUploadFile(file);
      onChange("avatarUrl", url);
    } catch {
      // Error handled by parent hook state
    } finally {
      setUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const handleDocumentFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !onUploadFile) return;

    try {
      setUploadingDocument(true);
      const url = await onUploadFile(file);
      onChange("website", url);
    } catch {
      // Error handled by parent hook state
    } finally {
      setUploadingDocument(false);
      if (documentInputRef.current) documentInputRef.current.value = "";
    }
  };

  const handleResumePhotoFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !onUploadFile) return;

    try {
      setUploadingResumePhoto(true);
      const url = await onUploadFile(file);
      onChange("resumePhotoUrl", url);
    } finally {
      setUploadingResumePhoto(false);
      if (resumePhotoInputRef.current) resumePhotoInputRef.current.value = "";
    }
  };

  return (
    <section className="rounded-3xl border border-border bg-muted p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold">Profile</h2>
        <div className="flex items-center gap-2">
          {hasProfile && (
            isEditing ? (
              <button
                type="button"
                onClick={onDelete}
                disabled={submitting}
                className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2 text-sm font-semibold text-destructive disabled:opacity-60"
              >
                Delete profile
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { setIsEditing(true); setFormOpen(true); }}
                className="rounded-xl border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary-text hover:bg-primary/20"
              >
                Edit profile
              </button>
            )
          )}
          {!hasProfile && !formOpen && <button type="button" onClick={() => { setIsEditing(true); setFormOpen(true); }} disabled={submitting} className="rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-60">Create profile</button>}
        </div>
      </div>

      {formOpen && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"><div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-border bg-popover p-6 shadow-2xl shadow-black/40">
        <div className="mb-5 flex items-center justify-between"><h3 className="text-xl font-bold">{hasProfile ? "Edit profile" : "Create profile"}</h3>{hasProfile && <button type="button" onClick={() => { setIsEditing(false); setFormOpen(false); }} disabled={submitting} className="text-muted-foreground hover:text-foreground">Close</button>}</div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm text-muted-foreground md:col-span-2">
          Full name <span className="text-destructive">*</span>
          <input disabled={!isEditing} value={form.fullName} onChange={(event) => onChange("fullName", event.target.value)} className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground disabled:cursor-default disabled:opacity-70" />
        </label>

        <label className="block text-sm text-muted-foreground md:col-span-2">
          Headline <span className="text-destructive">*</span>
          <input disabled={!isEditing} value={form.headline} onChange={(event) => onChange("headline", event.target.value)} className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground disabled:cursor-default disabled:opacity-70" />
        </label>

        <div className="block text-sm text-muted-foreground md:col-span-2">
          <span>Avatar Photo</span>
          <div className="mt-2 flex items-center gap-4">
            {form.avatarUrl ? (
              <img src={form.avatarUrl} alt="Avatar preview" className="h-16 w-16 rounded-full object-cover border-2 border-primary/40" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-border bg-input-background text-xs text-muted-foreground">
                No Photo
              </div>
            )}
            <div className="flex-1">
              <input disabled={!isEditing} value={form.avatarUrl} onChange={(event) => onChange("avatarUrl", event.target.value)} placeholder="File URL or upload photo below..." className="w-full rounded-xl border border-border bg-input-background px-3 py-2 text-foreground text-sm disabled:cursor-default disabled:opacity-70" />
              {isEditing && <div className="mt-2 flex items-center gap-2">
                <input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarFileChange} className="hidden" id="avatar-photo-upload" />
                <label htmlFor="avatar-photo-upload" className="cursor-pointer rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary-text hover:bg-primary/20">
                  {uploadingAvatar ? "Uploading photo..." : "📷 Upload Photo File"}
                </label>
              </div>}
            </div>
          </div>
        </div>

        <div className="block text-sm text-muted-foreground md:col-span-2">
          <span>Resume Photo <span className="text-muted-foreground">(separate from portfolio avatar)</span></span>
          <div className="mt-2 flex items-center gap-4">
            {form.resumePhotoUrl ? <img src={form.resumePhotoUrl} alt="Resume photo preview" className="h-20 w-16 rounded-lg object-cover border border-teal-400/40" /> : <div className="flex h-20 w-16 items-center justify-center rounded-lg border border-dashed border-border bg-input-background text-center text-xs text-muted-foreground">No photo</div>}
            <div className="flex-1">
              <input disabled={!isEditing} value={form.resumePhotoUrl} onChange={(event) => onChange("resumePhotoUrl", event.target.value)} placeholder="File URL or upload photo below..." className="w-full rounded-xl border border-border bg-input-background px-3 py-2 text-sm text-foreground disabled:cursor-default disabled:opacity-70" />
              {isEditing && <div className="mt-2">
                <input ref={resumePhotoInputRef} type="file" accept="image/*" onChange={handleResumePhotoFileChange} className="hidden" id="resume-photo-upload" />
                <label htmlFor="resume-photo-upload" className="cursor-pointer rounded-lg border border-teal-500/30 bg-teal-500/10 px-3 py-1.5 text-xs font-semibold text-teal-300 hover:bg-teal-500/20">{uploadingResumePhoto ? "Uploading photo..." : "Upload Resume Photo"}</label>
              </div>}
            </div>
          </div>
        </div>

        <label className="block text-sm text-muted-foreground">
          Email
          <input disabled={!isEditing} value={form.email} onChange={(event) => onChange("email", event.target.value)} className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground disabled:cursor-default disabled:opacity-70" />
        </label>

        <label className="block text-sm text-muted-foreground">
          Location
          <input disabled={!isEditing} value={form.location} onChange={(event) => onChange("location", event.target.value)} className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground disabled:cursor-default disabled:opacity-70" />
        </label>

        <label className="block text-sm text-muted-foreground">
          Availability
          <input disabled={!isEditing} value={form.availability} onChange={(event) => onChange("availability", event.target.value)} className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground disabled:cursor-default disabled:opacity-70" />
        </label>

        <label className="block text-sm text-muted-foreground md:col-span-2">
          Short introduction for Hero
          <textarea disabled={!isEditing} value={form.intro} onChange={(event) => onChange("intro", event.target.value)} rows={3} placeholder="A concise introduction shown in the Hero section" className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground disabled:cursor-default disabled:opacity-70" />
        </label>

        <label className="block text-sm text-muted-foreground">
          GitHub URL
          <input disabled={!isEditing} value={form.github} onChange={(event) => onChange("github", event.target.value)} className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground disabled:cursor-default disabled:opacity-70" />
        </label>

        <label className="block text-sm text-muted-foreground">
          LinkedIn URL
          <input disabled={!isEditing} value={form.linkedin} onChange={(event) => onChange("linkedin", event.target.value)} className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground disabled:cursor-default disabled:opacity-70" />
        </label>

        <div className="block text-sm text-muted-foreground">
          <span>Resume Document / Website URL</span>
          <input disabled={!isEditing} value={form.website} onChange={(event) => onChange("website", event.target.value)} placeholder="https://... or upload PDF document" className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground disabled:cursor-default disabled:opacity-70" />
          {isEditing && <div className="mt-2">
            <input ref={documentInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleDocumentFileChange} className="hidden" id="resume-document-upload" />
            <label htmlFor="resume-document-upload" className="cursor-pointer rounded-lg border border-success/30 bg-success/10 px-3 py-1.5 text-xs font-semibold text-success hover:bg-success/20">
              {uploadingDocument ? "Uploading document..." : "📄 Upload Document File (PDF/DOC)"}
            </label>
          </div>}
        </div>

        <label className="block text-sm text-muted-foreground md:col-span-2">
          Detailed About biography
          <textarea disabled={!isEditing} value={form.about} onChange={(event) => onChange("about", event.target.value)} rows={6} placeholder="Your background, strengths, experience, and professional focus" className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground disabled:cursor-default disabled:opacity-70" />
        </label>
      </div>
      <div className="mt-6 flex justify-end gap-2">{hasProfile && <button type="button" onClick={() => { setIsEditing(false); setFormOpen(false); }} disabled={submitting} className="rounded-xl border border-border px-4 py-2 text-sm text-muted-foreground">Cancel</button>}<button type="button" onClick={async () => { const saved = await onSave(); if (saved) { setIsEditing(false); setFormOpen(false); } }} disabled={submitting} className="rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-60">{submitting ? "Saving..." : hasProfile ? "Update profile" : "Create profile"}</button></div>
      </div></div>}
    </section>
  );
}
