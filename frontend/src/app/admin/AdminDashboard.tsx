import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import PasswordRecovery from "./PasswordRecovery";
import { useAdminDashboard } from "./useAdminDashboard";
import { ProfileSection } from "./sections/ProfileSection";
import { ProjectsSection } from "./sections/ProjectsSection";
import { SkillsSection } from "./sections/SkillsSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import { EducationSection } from "./sections/EducationSection";

export default function AdminDashboard() {
  const state = useAdminDashboard();
  const [recoveryMode, setRecoveryMode] = useState<"forgot" | "reset" | null>(() => window.location.pathname === "/admin/reset-password" ? "reset" : null);

  if (recoveryMode) {
    return <PasswordRecovery mode={recoveryMode} onBack={() => {
      window.location.assign("/admin");
    }} />;
  }

  const openPublicPortfolio = () => {
    window.open(`${window.location.origin}/`, "_blank", "noopener,noreferrer");
  };

  if (!state.token || !state.user) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
        <div className="w-full max-w-md rounded-3xl border border-border bg-muted p-8 shadow-2xl shadow-black/20">
          <div className="mb-6 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary" />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-primary-text">Portfolio Admin</p>
              <h1 className="text-xl font-bold">Login</h1>
            </div>
          </div>

          <form onSubmit={state.handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-sm text-muted-foreground">Email</label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={state.email}
                onChange={(event) => state.setEmail(event.target.value)}
                className="w-full rounded-xl border border-border bg-input-background px-3 py-2.5 text-foreground outline-none ring-0 placeholder:text-muted-foreground"
                placeholder="Your admin email"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-2 block text-sm text-muted-foreground">Password</label>
              <div className="relative">
                <input
                  id="admin-password"
                  autoComplete="current-password"
                  required
                  maxLength={256}
                  type={state.showPassword ? "text" : "password"}
                  value={state.password}
                  onChange={(event) => state.setPassword(event.target.value)}
                  className="w-full rounded-xl border border-border bg-input-background px-3 py-2.5 pr-10 text-foreground outline-none ring-0 placeholder:text-muted-foreground"
                  placeholder="Your password"
                />
                <button
                  type="button"
                  onClick={() => state.setShowPassword((current) => !current)}
                  className="absolute inset-y-0 right-3 flex items-center text-muted-foreground hover:text-foreground"
                  aria-label={state.showPassword ? "Hide password" : "Show password"}
                >
                  {state.showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="button" onClick={() => setRecoveryMode("forgot")} className="rounded-lg py-2 text-sm font-medium text-primary-text">Forgot password?</button>
            {state.error && <p className="text-sm text-destructive">{state.error}</p>}

            <button
              type="submit"
              disabled={state.loading}
              className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground disabled:opacity-60"
            >
              {state.loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-10">
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-border bg-muted p-4 sm:p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-primary-text">Portfolio Admin</p>
            <h1 className="mt-2 text-2xl font-bold">Content Dashboard</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openPublicPortfolio}
              className="rounded-xl border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary-text hover:bg-primary/20"
            >
              Preview portfolio
            </button>
            <button onClick={state.handleLogout} className="rounded-xl border border-border bg-input-background px-4 py-2 text-sm text-muted-foreground">
              Logout
            </button>
          </div>
        </div>

        {state.error && (
          <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {state.error}
          </div>
        )}

        <div className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-border bg-input-background p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Projects</p>
            <p className="mt-2 text-3xl font-bold">{state.content?.projects?.length ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-border bg-input-background p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Skills</p>
            <p className="mt-2 text-3xl font-bold">{state.content?.skills?.length ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-border bg-input-background p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Experience</p>
            <p className="mt-2 text-3xl font-bold">{state.content?.experience?.length ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-border bg-input-background p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Education</p>
            <p className="mt-2 text-3xl font-bold">{state.content?.education?.length ?? 0}</p>
          </div>
        </div>

        <div className="space-y-6">
          <ProfileSection
            form={state.form}
            hasProfile={Boolean(state.content?.profile?.id)}
            submitting={state.submitting}
            onChange={state.updateForm}
            onSave={state.saveProfile}
            onDelete={state.removeProfile}
            onUploadFile={state.uploadFile}
          />

          <ProjectsSection
            draftProject={state.draftProject}
            editingProjectId={state.editingProjectId}
            projects={state.content?.projects ?? []}
            submitting={state.submitting}
            setDraftProject={state.setDraftProject}
            onSave={state.saveProject}
            onEdit={state.startEditProject}
            onDelete={state.removeProject}
            onCancelEdit={state.resetProjectDraft}
            onUploadFile={state.uploadFile}
          />

          <SkillsSection
            draftSkill={state.draftSkill}
            editingSkillId={state.editingSkillId}
            skills={state.content?.skills ?? []}
            submitting={state.submitting}
            setDraftSkill={state.setDraftSkill}
            onSave={state.saveSkill}
            onEdit={state.startEditSkill}
            onDelete={state.removeSkill}
            onToggleVisibility={state.toggleSkillVisibility}
            onCancelEdit={state.resetSkillDraft}
            error={state.error}
          />

          <ExperienceSection
            draftExperience={state.draftExperience}
            editingExperienceId={state.editingExperienceId}
            experience={state.content?.experience ?? []}
            submitting={state.submitting}
            error={state.error}
            setDraftExperience={state.setDraftExperience}
            onSave={state.saveExperience}
            onEdit={state.startEditExperience}
            onDelete={state.removeExperience}
            onCancelEdit={state.resetExperienceDraft}
            formatDateInput={state.formatDateInput}
          />

          <EducationSection
            draftEducation={state.draftEducation}
            draftCertification={state.draftCertification}
            editingEducationId={state.editingEducationId}
            editingCertificationId={state.editingCertificationId}
            education={state.content?.education ?? []}
            certifications={state.content?.certifications ?? []}
            submitting={state.submitting}
            setDraftEducation={state.setDraftEducation}
            setDraftCertification={state.setDraftCertification}
            onSaveEducation={state.saveEducation}
            onEditEducation={state.startEditEducation}
            onDeleteEducation={state.removeEducation}
            onCancelEducationEdit={state.resetEducationDraft}
            onSaveCertification={state.saveCertification}
            onEditCertification={state.startEditCertification}
            onDeleteCertification={state.removeCertification}
            onCancelCertificationEdit={state.resetCertificationDraft}
          />
        </div>
      </div>
    </main>
  );
}
