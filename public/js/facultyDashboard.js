import { apiFetch } from "./api.js";
import { $, escapeHtml, setText } from "./dom.js";
import { authStore } from "./storage.js";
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
const pill = (label) => `<span class="pill">${escapeHtml(label)}</span>`;
const actionButtons = (kind, id) => `
  <div class="row" style="margin-top:10px">
    <button class="btn small primary" data-action="approve" data-kind="${kind}" data-id="${id}">Approve</button>
    <button class="btn small danger" data-action="reject" data-kind="${kind}" data-id="${id}">Reject</button>
  </div>
`;
const renderProjects = (items) => {
    const root = $("#pendingProjects");
    root.innerHTML = items.length
        ? items
            .map((p) => `<div class="card">
          <h3>${escapeHtml(p.title)}</h3>
          <p>${escapeHtml(p.description)}</p>
          <div class="meta">
            ${pill(p.studentId.name)}
            ${pill(p.studentId.email)}
            ${pill(new Date(p.createdAt).toLocaleString())}
          </div>
          ${actionButtons("project", p._id)}
        </div>`)
            .join("")
        : `<div class="notice">No pending projects.</div>`;
};
const renderCerts = (items) => {
    const root = $("#pendingCerts");
    root.innerHTML = items.length
        ? items
            .map((c) => `<div class="card">
          <h3>${escapeHtml(c.name)}</h3>
          <p>Issuer: ${escapeHtml(c.issuer)}</p>
          <div class="meta">
            ${pill(c.studentId.name)}
            ${pill(c.studentId.email)}
            <a class="pill" href="${escapeHtml(c.fileUrl)}" target="_blank" rel="noreferrer">View file</a>
          </div>
          ${actionButtons("cert", c._id)}
        </div>`)
            .join("")
        : `<div class="notice">No pending certifications.</div>`;
};
const renderSkills = (items) => {
    const root = $("#pendingSkills");
    root.innerHTML = items.length
        ? items
            .map((s) => `<div class="card">
          <h3>${escapeHtml(s.name)}</h3>
          <div class="meta">
            ${pill(s.level)}
            ${pill(s.studentId.name)}
          </div>
          ${actionButtons("skill", s._id)}
        </div>`)
            .join("")
        : `<div class="notice">No pending skills.</div>`;
};
const load = async () => {
    const [p, c, s] = await Promise.all([
        apiFetch("/projects/pending"),
        apiFetch("/certifications/pending"),
        apiFetch("/skills/pending")
    ]);
    renderProjects(p.projects);
    renderCerts(c.certifications);
    renderSkills(s.skills);
};
const init = () => {
    const auth = requireFaculty();
    if (!auth)
        return;
    setText($("#welcome"), `Welcome, ${auth.user.name}`);
    $("#logoutBtn").addEventListener("click", () => {
        authStore.clear();
        window.location.href = "/html/login.html";
    });
    const msg = $("#msg");
    const setMsg = (text, kind = "success") => {
        msg.classList.remove("error", "success");
        msg.classList.add(kind);
        setText(msg, text);
    };
    // event delegation (click handling)
    document.addEventListener("click", async (e) => {
        const target = e.target;
        const btn = target?.closest("button[data-action]");
        if (!btn)
            return;
        const action = btn.dataset.action;
        const kind = btn.dataset.kind;
        const id = btn.dataset.id;
        if (!action || !kind || !id)
            return;
        btn.disabled = true;
        try {
            if (kind === "project") {
                await apiFetch(`/projects/verify/${id}`, { method: "PUT", json: { status: action === "approve" ? "approved" : "rejected" } });
            }
            else if (kind === "cert") {
                await apiFetch(`/certifications/verify/${id}`, { method: "PUT", json: { status: action === "approve" ? "approved" : "rejected" } });
            }
            else {
                await apiFetch(`/skills/verify/${id}`, {
                    method: "PUT",
                    json: action === "approve" ? { verified: true } : { rejected: true }
                });
            }
            setMsg("Updated successfully.", "success");
            await load();
        }
        catch (err) {
            setMsg(err instanceof Error ? err.message : "Update failed", "error");
        }
        finally {
            btn.disabled = false;
        }
    });
    load().catch((err) => setMsg(err instanceof Error ? err.message : "Failed to load pending items", "error"));
};
init();
