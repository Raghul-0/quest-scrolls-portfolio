import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  fetchProjects,
  fetchProjectImages,
  createProject,
  updateProject,
  deleteProject,
  addProjectImage,
  deleteProjectImage,
  uploadFile,
  fetchSiteSetting,
  upsertSiteSetting,
} from "@/lib/supabase-queries";
import type { Project, ProjectImage } from "@/lib/supabase-queries";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Panel — RPG Portfolio" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPanel,
});

function AdminPanel() {
  const navigate = useNavigate();
  const [authed, setAuthed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectImages, setProjectImages] = useState<ProjectImage[]>([]);
  const [tab, setTab] = useState<"projects" | "settings">("projects");
  const [profilePicUrl, setProfilePicUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // New project form
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newTech, setNewTech] = useState("");
  const [newLiveUrl, setNewLiveUrl] = useState("");
  const [newGithubUrl, setNewGithubUrl] = useState("");
  const [showNewForm, setShowNewForm] = useState(false);

  // Check auth
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate({ to: "/login" });
      } else {
        setAuthed(true);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate({ to: "/login" });
        setAuthed(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const loadProjects = useCallback(async () => {
    const data = await fetchProjects();
    setProjects(data);
  }, []);

  const loadSettings = useCallback(async () => {
    const pic = await fetchSiteSetting("profile_pic_url");
    setProfilePicUrl(pic || "");
  }, []);

  useEffect(() => {
    if (authed) {
      loadProjects();
      loadSettings();
    }
  }, [authed, loadProjects, loadSettings]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  const flash = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3000);
  };

  const handleCreateProject = async () => {
    if (!newTitle.trim()) return;
    setSaving(true);
    try {
      await createProject({
        title: newTitle,
        description: newDesc,
        tech_stack: newTech.split(",").map((t) => t.trim()).filter(Boolean),
        live_url: newLiveUrl || null,
        github_url: newGithubUrl || null,
        display_order: projects.length,
      });
      setNewTitle("");
      setNewDesc("");
      setNewTech("");
      setNewLiveUrl("");
      setNewGithubUrl("");
      setShowNewForm(false);
      await loadProjects();
      flash("✅ Project created!");
    } catch (err) {
      flash("❌ Failed to create project");
    }
    setSaving(false);
  };

  const handleUpdateProject = async () => {
    if (!editingProject) return;
    setSaving(true);
    try {
      await updateProject(editingProject.id, {
        title: editingProject.title,
        description: editingProject.description,
        tech_stack: editingProject.tech_stack,
        live_url: editingProject.live_url,
        github_url: editingProject.github_url,
        featured: editingProject.featured,
      });
      await loadProjects();
      flash("✅ Project updated!");
    } catch {
      flash("❌ Failed to update");
    }
    setSaving(false);
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm("Delete this project?")) return;
    await deleteProject(id);
    setEditingProject(null);
    await loadProjects();
    flash("🗑️ Project deleted");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, projectId: string) => {
    const files = e.target.files;
    if (!files) return;
    setSaving(true);
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const path = `${projectId}/${Date.now()}-${file.name}`;
      try {
        const url = await uploadFile("project-images", path, file);
        await addProjectImage({
          project_id: projectId,
          image_url: url,
          caption: "",
          display_order: projectImages.length + i,
        });
      } catch {
        flash("❌ Failed to upload image");
      }
    }
    const imgs = await fetchProjectImages(projectId);
    setProjectImages(imgs);
    setSaving(false);
    flash("✅ Images uploaded!");
  };

  const handleDeleteImage = async (imageId: string, projectId: string) => {
    await deleteProjectImage(imageId);
    const imgs = await fetchProjectImages(projectId);
    setProjectImages(imgs);
    flash("🗑️ Image removed");
  };

  const handleProfilePicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    try {
      const url = await uploadFile("site-assets", `profile-pic-${Date.now()}.${file.name.split(".").pop()}`, file);
      await upsertSiteSetting("profile_pic_url", url);
      setProfilePicUrl(url);
      flash("✅ Profile picture updated!");
    } catch {
      flash("❌ Failed to upload");
    }
    setSaving(false);
  };

  const selectProjectForEdit = async (project: Project) => {
    setEditingProject({ ...project });
    const imgs = await fetchProjectImages(project.id);
    setProjectImages(imgs);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "oklch(0.12 0.02 260)" }}>
        <p className="pixel-text text-sm" style={{ color: "oklch(0.78 0.15 80)" }}>Loading...</p>
      </div>
    );
  }

  if (!authed) return null;

  const inputStyle = {
    background: "oklch(0.2 0.02 260)",
    border: "2px solid oklch(0.35 0.04 80)",
    color: "oklch(0.92 0.02 80)",
  };

  return (
    <div className="min-h-screen px-4 py-8" style={{ background: "oklch(0.12 0.02 260)" }}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="pixel-text text-sm glow-gold" style={{ color: "oklch(0.78 0.15 80)" }}>
            🛡️ ADMIN PANEL
          </h1>
          <div className="flex gap-3">
            <a href="/" className="rpg-button text-center">🏠 PORTFOLIO</a>
            <button onClick={handleLogout} className="rpg-button">🚪 LOGOUT</button>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className="rpg-frame p-3 mb-4 text-center">
            <p className="pixel-body text-lg" style={{ color: "oklch(0.78 0.15 80)" }}>{message}</p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-3 mb-6">
          {(["projects", "settings"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="rpg-button"
              style={{
                background: tab === t ? "linear-gradient(180deg, oklch(0.35 0.06 260), oklch(0.25 0.04 260))" : undefined,
                boxShadow: tab === t ? "0 0 15px oklch(0.78 0.15 80 / 0.3)" : undefined,
              }}
            >
              {t === "projects" ? "📦 PROJECTS" : "⚙️ SETTINGS"}
            </button>
          ))}
        </div>

        {/* Projects Tab */}
        {tab === "projects" && (
          <div className="space-y-4">
            <button
              onClick={() => setShowNewForm(!showNewForm)}
              className="rpg-button w-full text-center"
            >
              {showNewForm ? "✕ CANCEL" : "➕ NEW PROJECT"}
            </button>

            {/* New project form */}
            {showNewForm && (
              <div className="rpg-frame p-6 space-y-3">
                <h3 className="pixel-text text-xs mb-3" style={{ color: "oklch(0.6 0.18 155)" }}>CREATE NEW PROJECT</h3>
                <input placeholder="Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="w-full px-3 py-2 pixel-body text-lg rounded-sm" style={inputStyle} />
                <textarea placeholder="Description" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} rows={3} className="w-full px-3 py-2 pixel-body text-lg rounded-sm" style={inputStyle} />
                <input placeholder="Tech stack (comma separated)" value={newTech} onChange={(e) => setNewTech(e.target.value)} className="w-full px-3 py-2 pixel-body text-lg rounded-sm" style={inputStyle} />
                <input placeholder="Live URL (optional)" value={newLiveUrl} onChange={(e) => setNewLiveUrl(e.target.value)} className="w-full px-3 py-2 pixel-body text-lg rounded-sm" style={inputStyle} />
                <input placeholder="GitHub URL (optional)" value={newGithubUrl} onChange={(e) => setNewGithubUrl(e.target.value)} className="w-full px-3 py-2 pixel-body text-lg rounded-sm" style={inputStyle} />
                <button onClick={handleCreateProject} disabled={saving} className="rpg-button w-full text-center">
                  {saving ? "CREATING..." : "✅ CREATE PROJECT"}
                </button>
              </div>
            )}

            {/* Project list */}
            {projects.map((project) => (
              <div key={project.id} className="rpg-frame p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="pixel-text text-xs" style={{ color: "oklch(0.78 0.15 80)" }}>
                      {project.title}
                    </h3>
                    <p className="pixel-body text-sm mt-1" style={{ color: "oklch(0.6 0.04 260)" }}>
                      {project.tech_stack.join(", ")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => selectProjectForEdit(project)} className="rpg-button">✏️ EDIT</button>
                    <button onClick={() => handleDeleteProject(project.id)} className="rpg-button" style={{ borderColor: "oklch(0.55 0.25 25)" }}>🗑️</button>
                  </div>
                </div>

                {/* Edit form inline */}
                {editingProject?.id === project.id && (
                  <div className="mt-4 pt-4 space-y-3" style={{ borderTop: "1px solid oklch(0.35 0.04 80)" }}>
                    <input value={editingProject.title} onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })} className="w-full px-3 py-2 pixel-body text-lg rounded-sm" style={inputStyle} />
                    <textarea value={editingProject.description || ""} onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })} rows={3} className="w-full px-3 py-2 pixel-body text-lg rounded-sm" style={inputStyle} />
                    <input value={editingProject.tech_stack.join(", ")} onChange={(e) => setEditingProject({ ...editingProject, tech_stack: e.target.value.split(",").map((t) => t.trim()).filter(Boolean) })} className="w-full px-3 py-2 pixel-body text-lg rounded-sm" style={inputStyle} placeholder="Tech (comma separated)" />
                    <input value={editingProject.live_url || ""} onChange={(e) => setEditingProject({ ...editingProject, live_url: e.target.value || null })} className="w-full px-3 py-2 pixel-body text-lg rounded-sm" style={inputStyle} placeholder="Live URL" />
                    <input value={editingProject.github_url || ""} onChange={(e) => setEditingProject({ ...editingProject, github_url: e.target.value || null })} className="w-full px-3 py-2 pixel-body text-lg rounded-sm" style={inputStyle} placeholder="GitHub URL" />
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={editingProject.featured} onChange={(e) => setEditingProject({ ...editingProject, featured: e.target.checked })} />
                      <span className="pixel-body text-lg" style={{ color: "oklch(0.78 0.15 80)" }}>★ Featured</span>
                    </label>
                    <button onClick={handleUpdateProject} disabled={saving} className="rpg-button w-full text-center">
                      {saving ? "SAVING..." : "💾 SAVE CHANGES"}
                    </button>

                    {/* Image management */}
                    <div className="mt-4 pt-4" style={{ borderTop: "1px solid oklch(0.35 0.04 80)" }}>
                      <h4 className="pixel-text text-xs mb-3" style={{ color: "oklch(0.55 0.2 290)" }}>
                        📸 SCREENSHOTS ({projectImages.length}/10)
                      </h4>
                      <div className="grid grid-cols-5 gap-2 mb-3">
                        {projectImages.map((img) => (
                          <div key={img.id} className="relative group">
                            <img src={img.image_url} alt={img.caption || "Screenshot"} className="w-full h-16 object-cover rounded" style={{ border: "1px solid oklch(0.35 0.04 80)" }} />
                            <button
                              onClick={() => handleDeleteImage(img.id, project.id)}
                              className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                              style={{ background: "oklch(0.55 0.25 25)", color: "white" }}
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                      {projectImages.length < 10 && (
                        <label className="rpg-button inline-block cursor-pointer text-center">
                          📤 UPLOAD IMAGES
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, project.id)}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {projects.length === 0 && (
              <div className="rpg-frame p-8 text-center">
                <p className="pixel-body text-lg" style={{ color: "oklch(0.5 0.03 260)" }}>
                  No projects yet. Create your first one!
                </p>
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {tab === "settings" && (
          <div className="rpg-frame p-6 space-y-6">
            <div>
              <h3 className="pixel-text text-xs mb-3" style={{ color: "oklch(0.55 0.2 290)" }}>
                PROFILE PICTURE
              </h3>
              <div className="flex items-center gap-4">
                <div
                  className="w-20 h-20 rounded-sm overflow-hidden"
                  style={{ border: "3px solid oklch(0.78 0.15 80)" }}
                >
                  {profilePicUrl ? (
                    <img src={profilePicUrl} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ background: "oklch(0.2 0.02 260)" }}>
                      <span className="pixel-body text-2xl">👤</span>
                    </div>
                  )}
                </div>
                <label className="rpg-button inline-block cursor-pointer text-center">
                  📤 UPLOAD
                  <input type="file" accept="image/*" onChange={handleProfilePicUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
