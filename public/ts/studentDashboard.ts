import { apiFetch } from "./api.js";
import { $, escapeHtml, setText } from "./dom.js";
import { authStore } from "./storage.js";
import type { Certification, Project, Skill } from "./types.js";

type FacultyListItem = { _id: string; name: string; email: string; role: "faculty" };

const requireStudent = () => {
  const auth = authStore.get();
  if (!auth) {
    window.location.href = "/html/login.html";
    return null;
  }
  if (auth.user.role !== "student") {
    window.location.href = "/html/index.html";
    return null;
  }
  return auth;
};

const statusPill = (status: string) => {
  const cls = status === "approved" ? "ok" : status === "rejected" ? "bad" : "warn";
  return `<span class="pill ${cls}">${escapeHtml(status)}</span>`;
};

const renderProjects = (items: Project[]) => {
  const list = $("#projectList");
  list.innerHTML = items.length
    ? items
        .map(
          (p) => `<div class="card">
        <h3>${escapeHtml(p.title)}</h3>
        <p>${escapeHtml(p.description)}</p>
        <div class="meta">
          ${statusPill(p.status)}
          <span class="pill">${new Date(p.createdAt).toLocaleString()}</span>
        </div>
      </div>`
        )
        .join("")
    : `<div class="notice">No projects yet.</div>`;
};

const renderCerts = (items: Certification[]) => {
  const list = $("#certList");
  list.innerHTML = items.length
    ? items
        .map(
          (c) => `<div class="card">
        <h3>${escapeHtml(c.name)}</h3>
        <p>Issuer: ${escapeHtml(c.issuer)}</p>
        <div class="meta">
          ${statusPill(c.status)}
          <span class="pill">${new Date(c.createdAt).toLocaleString()}</span>
          <a class="pill" href="${escapeHtml(c.fileUrl)}" target="_blank" rel="noreferrer">View file</a>
        </div>
      </div>`
        )
        .join("")
    : `<div class="notice">No certifications yet.</div>`;
};

const renderSkills = (items: Skill[]) => {
  const list = $("#skillList");
  list.innerHTML = items.length
    ? items
        .map((s) => {
          const pill = s.verified ? `<span class="pill ok">verified</span>` : `<span class="pill warn">pending</span>`;
          return `<div class="card">
            <h3>${escapeHtml(s.name)}</h3>
            <div class="meta">
              <span class="pill">${escapeHtml(s.level)}</span>
              ${pill}
              <span class="pill">${new Date(s.createdAt).toLocaleString()}</span>
            </div>
          </div>`;
        })
        .join("")
    : `<div class="notice">No skills yet.</div>`;
};

const showMsg = (el: HTMLElement, message: string, kind: "error" | "success" = "success") => {
  el.classList.remove("error", "success");
  el.classList.add(kind);
  setText(el, message);
};

const setFacultyOptions = (selects: HTMLSelectElement[], faculty: FacultyListItem[]) => {
  const options =
    `<option value="">Select faculty</option>` +
    faculty
      .map((f) => `<option value="${escapeHtml(f._id)}">${escapeHtml(f.name)} (${escapeHtml(f.email)})</option>`)
      .join("");
  selects.forEach((s) => (s.innerHTML = options));
};

const loadAll = async () => {
  const [projectsRes, certRes, skillRes] = await Promise.all([
    apiFetch<{ projects: Project[] }>("/projects/mine"),
    apiFetch<{ certifications: Certification[] }>("/certifications/mine"),
    apiFetch<{ skills: Skill[] }>("/skills/mine")
  ]);
  renderProjects(projectsRes.projects);
  renderCerts(certRes.certifications);
  renderSkills(skillRes.skills);
};

const init = () => {
  const auth = requireStudent();
  if (!auth) return;

  setText($("#welcome"), `Welcome, ${auth.user.name}`);
  $("#logoutBtn").addEventListener("click", () => {
    authStore.clear();
    window.location.href = "/html/login.html";
  });

  const projectForm = $("#projectForm") as HTMLFormElement;
  const certForm = $("#certForm") as HTMLFormElement;
  const skillForm = $("#skillForm") as HTMLFormElement;

  const pFaculty = $("#pFaculty") as HTMLSelectElement;
  const cFaculty = $("#cFaculty") as HTMLSelectElement;
  const sFaculty = $("#sFaculty") as HTMLSelectElement;

  const projectMsg = $("#projectMsg");
  const certMsg = $("#certMsg");
  const skillMsg = $("#skillMsg");

  const loadFaculty = async () => {
    const res = await apiFetch<{ faculty: FacultyListItem[] }>("/users/faculty");
    setFacultyOptions([pFaculty, cFaculty, sFaculty], res.faculty);
  };

  projectForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(projectForm);
    const title = String(fd.get("title") ?? "").trim();
    const description = String(fd.get("description") ?? "").trim();
    const facultyId = String(fd.get("facultyId") ?? "").trim();
    if (!title || !description) return showMsg(projectMsg, "Title and description are required.", "error");
    if (!facultyId) return showMsg(projectMsg, "Please select a faculty.", "error");

    try {
      await apiFetch("/projects", { method: "POST", json: { title, description, facultyId } });
      projectForm.reset();
      showMsg(projectMsg, "Project submitted (pending verification).", "success");
      await loadAll();
    } catch (err) {
      showMsg(projectMsg, err instanceof Error ? err.message : "Failed to submit project", "error");
    }
  });

  // Uses Promises + async/await, and FormData for uploads
  certForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const token = authStore.get()?.token ?? "";
    if (!token) return;

    const fd = new FormData(certForm);
    const name = String(fd.get("name") ?? "").trim();
    const issuer = String(fd.get("issuer") ?? "").trim();
    const facultyId = String(fd.get("facultyId") ?? "").trim();
    const file = fd.get("file");
    if (!name || !issuer || !(file instanceof File) || file.size === 0) {
      return showMsg(certMsg, "Name, issuer, and file are required.", "error");
    }
    if (!facultyId) return showMsg(certMsg, "Please select a faculty.", "error");

    try {
      const res = await fetch("http://localhost:5000/api/certifications", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = (await res.json()) as { message?: string };
      if (!res.ok) throw new Error(data.message ?? "Upload failed");

      certForm.reset();
      showMsg(certMsg, "Certification uploaded (pending verification).", "success");
      await loadAll();
    } catch (err) {
      showMsg(certMsg, err instanceof Error ? err.message : "Upload failed", "error");
    }
  });

  skillForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(skillForm);
    const name = String(fd.get("name") ?? "").trim();
    const level = String(fd.get("level") ?? "").trim();
    const facultyId = String(fd.get("facultyId") ?? "").trim();
    if (!name || !level) return showMsg(skillMsg, "Name and level are required.", "error");
    if (!facultyId) return showMsg(skillMsg, "Please select a faculty.", "error");

    try {
      await apiFetch("/skills", { method: "POST", json: { name, level, facultyId } });
      skillForm.reset();
      showMsg(skillMsg, "Skill added (pending verification).", "success");
      await loadAll();
    } catch (err) {
      showMsg(skillMsg, err instanceof Error ? err.message : "Failed to add skill", "error");
    }
  });

  Promise.all([loadFaculty(), loadAll()]).catch((err) =>
    showMsg(projectMsg, err instanceof Error ? err.message : "Failed to load data", "error")
  );
};

init();

