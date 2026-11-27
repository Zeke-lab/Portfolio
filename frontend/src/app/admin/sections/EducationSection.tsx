import type { CertificationContent, CertificationDraft, EducationContent, EducationDraft } from "../types";
import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";

type Props = {
  draftEducation: EducationDraft;
  draftCertification: CertificationDraft;
  editingEducationId: string | null;
  editingCertificationId: string | null;
  education: EducationContent[];
  certifications: CertificationContent[];
  submitting: boolean;
  setDraftEducation: Dispatch<SetStateAction<EducationDraft>>;
  setDraftCertification: Dispatch<SetStateAction<CertificationDraft>>;
  onSaveEducation: () => void;
  onEditEducation: (item: EducationContent) => void;
  onDeleteEducation: (id: string) => void;
  onCancelEducationEdit: () => void;
  onSaveCertification: () => void;
  onEditCertification: (item: CertificationContent) => void;
  onDeleteCertification: (id: string) => void;
  onCancelCertificationEdit: () => void;
};

export function EducationSection({
  draftEducation,
  draftCertification,
  editingEducationId,
  editingCertificationId,
  education,
  certifications,
  submitting,
  setDraftEducation,
  setDraftCertification,
  onSaveEducation,
  onEditEducation,
  onDeleteEducation,
  onCancelEducationEdit,
  onSaveCertification,
  onEditCertification,
  onDeleteCertification,
  onCancelCertificationEdit,
}: Props) {
  const [educationFormOpen, setEducationFormOpen] = useState(false);
  const [certificationFormOpen, setCertificationFormOpen] = useState(false);
  const closeEducation = () => { onCancelEducationEdit(); setEducationFormOpen(false); };
  const closeCertification = () => { onCancelCertificationEdit(); setCertificationFormOpen(false); };

  return (
    <section className="rounded-3xl border border-border bg-muted p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold">Education & Certifications</h2>
        <button type="button" onClick={() => { onCancelEducationEdit(); setEducationFormOpen(true); }} disabled={submitting} className="rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 text-sm font-semibold text-primary-text disabled:opacity-60">Create education</button>
      </div>
      {educationFormOpen && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"><div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border bg-popover p-6 shadow-2xl shadow-black/40">
        <div className="mb-5 flex items-center justify-between"><h3 className="text-xl font-bold">{editingEducationId ? "Edit education" : "Create education"}</h3><button type="button" onClick={closeEducation} disabled={submitting} className="text-muted-foreground hover:text-foreground">Close</button></div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm text-muted-foreground">
          Institution
          <input value={draftEducation.institution} onChange={(event) => setDraftEducation((current) => ({ ...current, institution: event.target.value }))} placeholder="University of Technology" className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground" />
        </label>
        <label className="block text-sm text-muted-foreground">
          Degree / Certificate
          <input value={draftEducation.degree} onChange={(event) => setDraftEducation((current) => ({ ...current, degree: event.target.value }))} placeholder="BSc in Computer Science" className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground" />
        </label>
        <label className="block text-sm text-muted-foreground">
          Field of study
          <input value={draftEducation.field} onChange={(event) => setDraftEducation((current) => ({ ...current, field: event.target.value }))} placeholder="Computer Science" className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground" />
        </label>
        <label className="block text-sm text-muted-foreground">
          Start month
          <input type="month" value={draftEducation.startDate} onChange={(event) => setDraftEducation((current) => ({ ...current, startDate: event.target.value }))} className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground" />
        </label>
        <label className="block text-sm text-muted-foreground">
          End month
          <input type="month" value={draftEducation.endDate} onChange={(event) => setDraftEducation((current) => ({ ...current, endDate: event.target.value }))} className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground" />
        </label>
        <label className="block text-sm text-muted-foreground md:col-span-2">
          Details
          <textarea value={draftEducation.description} onChange={(event) => setDraftEducation((current) => ({ ...current, description: event.target.value }))} rows={3} placeholder="Include key study focus or certification summary..." className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground" />
        </label>
      </div>
      <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={closeEducation} disabled={submitting} className="rounded-xl border border-border px-4 py-2 text-sm text-muted-foreground">Cancel</button><button type="button" onClick={async () => { await onSaveEducation(); setEducationFormOpen(false); }} disabled={submitting} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60">{submitting ? "Saving..." : editingEducationId ? "Update education" : "Create education"}</button></div>
      </div></div>}

      <div className="mt-6">
        <p className="mb-3 text-sm font-semibold text-muted-foreground">Existing education</p>
        <div className="space-y-3">
          {education.length === 0 && <p className="text-sm text-muted-foreground">No education yet.</p>}
          {education.map((item) => (
            <div key={item.id} className="rounded-2xl border border-border bg-input-background p-4">
              <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{item.degree || "Education"} - {item.institution}</h3>
                  <p className="text-xs text-muted-foreground">{item.field || "No field"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => { onEditEducation(item); setEducationFormOpen(true); }} disabled={submitting} className="rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary-text disabled:opacity-60">Edit</button>
                  <button type="button" onClick={() => onDeleteEducation(item.id)} disabled={submitting} className="rounded-lg border border-destructive/40 bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive disabled:opacity-60">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-border bg-input-background p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Certification</h3>
          <button type="button" onClick={() => { onCancelCertificationEdit(); setCertificationFormOpen(true); }} disabled={submitting} className="rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 text-sm font-semibold text-primary-text disabled:opacity-60">Create certification</button>
        </div>
        {certificationFormOpen && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"><div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border bg-popover p-6 shadow-2xl shadow-black/40">
          <div className="mb-5 flex items-center justify-between"><h3 className="text-xl font-bold">{editingCertificationId ? "Edit certification" : "Create certification"}</h3><button type="button" onClick={closeCertification} disabled={submitting} className="text-muted-foreground hover:text-foreground">Close</button></div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm text-muted-foreground">
            Title
            <input value={draftCertification.title} onChange={(event) => setDraftCertification((current) => ({ ...current, title: event.target.value }))} placeholder="AWS Certified Solutions Architect" className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground" />
          </label>
          <label className="block text-sm text-muted-foreground">
            Issuer
            <input value={draftCertification.issuer} onChange={(event) => setDraftCertification((current) => ({ ...current, issuer: event.target.value }))} placeholder="Amazon Web Services" className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground" />
          </label>
          <label className="block text-sm text-muted-foreground">
            Year
            <input value={draftCertification.year} onChange={(event) => setDraftCertification((current) => ({ ...current, year: event.target.value }))} placeholder="2025" className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground" />
          </label>
          <label className="block text-sm text-muted-foreground">
            Issued month
            <input type="month" value={draftCertification.issuedAt} onChange={(event) => setDraftCertification((current) => ({ ...current, issuedAt: event.target.value }))} className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground" />
          </label>
          <label className="block text-sm text-muted-foreground md:col-span-2">
            Credential URL
            <input value={draftCertification.credentialUrl} onChange={(event) => setDraftCertification((current) => ({ ...current, credentialUrl: event.target.value }))} placeholder="https://www.credly.com/..." className="mt-2 w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground" />
          </label>
        </div>
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={closeCertification} disabled={submitting} className="rounded-xl border border-border px-4 py-2 text-sm text-muted-foreground">Cancel</button><button type="button" onClick={async () => { await onSaveCertification(); setCertificationFormOpen(false); }} disabled={submitting} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60">{submitting ? "Saving..." : editingCertificationId ? "Update certification" : "Create certification"}</button></div>
        </div></div>}

        <div className="mt-4 space-y-3">
          <p className="text-sm font-semibold text-muted-foreground">Existing certifications</p>
          {certifications.length === 0 && <p className="text-sm text-muted-foreground">No certifications yet.</p>}
          {certifications.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-xl border border-border bg-input-background px-3 py-2">
              <div>
                <p className="text-sm font-medium text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.issuer}</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => { onEditCertification(item); setCertificationFormOpen(true); }} disabled={submitting} className="rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary-text disabled:opacity-60">Edit</button>
                <button type="button" onClick={() => onDeleteCertification(item.id)} disabled={submitting} className="rounded-lg border border-destructive/40 bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive disabled:opacity-60">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
