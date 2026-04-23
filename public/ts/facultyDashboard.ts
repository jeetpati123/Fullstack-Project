import { apiFetch } from "./api.js";
import { $, escapeHtml, setText } from "./dom.js";
import { authStore } from "./storage.js";

type PendingProject = {
  _id: string;
  title: string;
  description: string;
  status: "pending";
  studentId: { name: string; email: string };
  createdAt: string;
};

type PendingCert = {
  _id: string;
  name: string;
  issuer: string;
  fileUrl: string;
  status: "pending";
  studentId: { name: string; email: string };
  createdAt: string;
};

type PendingSkill = {
  _id: string;
  name: string;
  level: string;
  verified: false;
  studentId: { name: string; email: string };
  createdAt: string;
};

const requireFaculty = () => {
  const auth = authStore.get();
  if (!auth) {
    window.location.href = "/html/login.html";
    return null;
  }
  if (auth.user.role !== "faculty") {
    window.location.href = "/html/index.html";
    return null;
  }
  return auth;
};

const pill = (label: string) => `<span class="pill">${escapeHtml(label)}</span>`;

const actionButtons = (kind: "project" | "cert" | "skill", id: string) => `
  <div class="row" style="margin-top:10px">
    <button class="btn small primary" data-action="approve" data-kind="${kind}" data-id="${id}">Approve</button>
    <button class="btn small danger" data-action="reject" data-kind="${kind}" data-id="${id}">Reject</button>
  </div>
`;

const renderProjects = (items: PendingProject[]) => {
  const root = $("#pendingProjects");
  root.innerHTML = items.length
    ? items
        .map(
          (p) => `<div class="card">
          <h3>${escapeHtml(p.title)}</h3>
          <p>${escapeHtml(p.description)}</p>
          <div class="meta">
            ${pill(p.studentId.name)}
            ${pill(p.studentId.email)}
            ${pill(new Date(p.createdAt).toLocaleString())}
          </div>
          ${actionButtons("project", p._id)}
        </div>`
        )
        .join("")
    : `<div class="notice">No pending projects.</div>`;
};

const renderCerts = (items: PendingCert[]) => {
  const root = $("#pendingCerts");
  root.innerHTML = items.length
    ? items
        .map(
          (c) => `<div class="card">
          <h3>${escapeHtml(c.name)}</h3>
          <p>Issuer: ${escapeHtml(c.issuer)}</p>
          <div class="meta">
            ${pill(c.studentId.name)}
            ${pill(c.studentId.email)}
            <a class="pill" href="${escapeHtml(c.fileUrl)}" target="_blank" rel="noreferrer">View file</a>
          </div>
          ${actionButtons("cert", c._id)}
        </div>`
        )
        .join("")
    : `<div class="notice">No pending certifications.</div>`;
};

const renderSkills = (items: PendingSkill[]) => {
  const root = $("#pendingSkills");
  root.innerHTML = items.length
    ? items
        .map(
          (s) => `<div class="card">
          <h3>${escapeHtml(s.name)}</h3>
          <div class="meta">
            ${pill(s.level)}
            ${pill(s.studentId.name)}
          </div>
          ${actionButtons("skill", s._id)}
        </div>`
        )
        .join("")
    : `<div class="notice">No pending skills.</div>`;
};

const load = async () => {
  const [p, c, s] = await Promise.all([
    apiFetch<{ projects: PendingProject[] }>("/projects/pending"),
    apiFetch<{ certifications: PendingCert[] }>("/certifications/pending"),
    apiFetch<{ skills: PendingSkill[] }>("/skills/pending")
  ]);
  renderProjects(p.projects);
  renderCerts(c.certifications);
  renderSkills(s.skills);
};

const init = () => {
  const auth = requireFaculty();
  if (!auth) return;

  setText($("#welcome"), `Welcome, ${auth.user.name}`);
  $("#logoutBtn").addEventListener("click", () => {
    authStore.clear();
    window.location.href = "/html/login.html";
  });

  const msg = $("#msg");
  const setMsg = (text: string, kind: "error" | "success" = "success") => {
    msg.classList.remove("error", "success");
    msg.classList.add(kind);
    setText(msg, text);
  };

  // event delegation (click handling)
  document.addEventListener("click", async (e) => {
    const target = e.target as HTMLElement | null;
    const btn = target?.closest("button[data-action]") as HTMLButtonElement | null;
    if (!btn) return;

    const action = btn.dataset.action as "approve" | "reject" | undefined;
    const kind = btn.dataset.kind as "project" | "cert" | "skill" | undefined;
    const id = btn.dataset.id;
    if (!action || !kind || !id) return;

    btn.disabled = true;
    try {
      if (kind === "project") {
        await apiFetch(`/projects/verify/${id}`, { method: "PUT", json: { status: action === "approve" ? "approved" : "rejected" } });
      } else if (kind === "cert") {
        await apiFetch(`/certifications/verify/${id}`, { method: "PUT", json: { status: action === "approve" ? "approved" : "rejected" } });
      } else {
        await apiFetch(`/skills/verify/${id}`, {
          method: "PUT",
          json: action === "approve" ? { verified: true } : { rejected: true }
        });
      }

      setMsg("Updated successfully.", "success");
      await load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Update failed", "error");
    } finally {
      btn.disabled = false;
    }
  });

  load().catch((err) => setMsg(err instanceof Error ? err.message : "Failed to load pending items", "error"));
};

init();

