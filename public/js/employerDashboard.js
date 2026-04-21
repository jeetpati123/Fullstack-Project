import { apiFetch } from "./api.js";
import { $, escapeHtml, setText } from "./dom.js";
import { authStore } from "./storage.js";
const requireEmployer = () => {
    const auth = authStore.get();
    if (!auth) {
        window.location.href = "/html/login.html";
        return null;
    }
    if (auth.user.role !== "employer") {
        window.location.href = "/html/index.html";
        return null;
    }
    return auth;
};
const renderStudents = (items) => {
    const list = $("#studentList");
    list.innerHTML = items.length
        ? items
            .map((s) => `<div class="card">
          <h3>${escapeHtml(s.name)}</h3>
          <p>${escapeHtml(s.email)}</p>
          <div class="row" style="margin-top:10px">
            <button class="btn small primary" data-student-id="${s._id}" type="button">View verified profile</button>
          </div>
        </div>`)
            .join("")
        : `<div class="notice">No students found.</div>`;
};
const renderProfile = (data) => {
    const root = $("#profile");
    const section = (title, html) => `
    <div class="card" style="margin-top:10px">
      <h3>${escapeHtml(title)}</h3>
      ${html}
    </div>
  `;
    const renderProjects = (projects) => projects.length
        ? `<div class="list">${projects
            .map((p) => `<div class="card">
              <h3>${escapeHtml(p.title)}</h3>
              <p>${escapeHtml(p.description)}</p>
            </div>`)
            .join("")}</div>`
        : `<div class="notice">No verified projects.</div>`;
    const renderCerts = (certs) => certs.length
        ? `<div class="list">${certs
            .map((c) => `<div class="card">
              <h3>${escapeHtml(c.name)}</h3>
              <p>Issuer: ${escapeHtml(c.issuer)}</p>
              <a class="pill" href="${escapeHtml(c.fileUrl)}" target="_blank" rel="noreferrer">View file</a>
            </div>`)
            .join("")}</div>`
        : `<div class="notice">No verified certifications.</div>`;
    const renderSkills = (skills) => skills.length
        ? `<div class="list">${skills
            .map((s) => `<div class="card">
              <h3>${escapeHtml(s.name)}</h3>
              <div class="meta"><span class="pill">${escapeHtml(s.level)}</span><span class="pill ok">verified</span></div>
            </div>`)
            .join("")}</div>`
        : `<div class="notice">No verified skills.</div>`;
    root.innerHTML = `
    <div class="panel">
      <h3>${escapeHtml(data.student.name)}</h3>
      <p class="notice">${escapeHtml(data.student.email)}</p>
      ${section("Verified Projects", renderProjects(data.projects))}
      ${section("Verified Certifications", renderCerts(data.certifications))}
      ${section("Verified Skills", renderSkills(data.skills))}
    </div>
  `;
};
const init = () => {
    const auth = requireEmployer();
    if (!auth)
        return;
    setText($("#welcome"), `Welcome, ${auth.user.name}`);
    $("#logoutBtn").addEventListener("click", () => {
        authStore.clear();
        window.location.href = "/html/login.html";
    });
    const search = $("#search");
    const sort = $("#sort");
    let allStudents = [];
    const apply = () => {
        const q = search.value.trim().toLowerCase();
        const filtered = allStudents.filter((s) => `${s.name} ${s.email}`.toLowerCase().includes(q));
        const sorted = (() => {
            const copy = [...filtered]; // spread (mandatory ES6 feature)
            const mode = sort.value;
            if (mode === "az")
                copy.sort((a, b) => a.name.localeCompare(b.name));
            else if (mode === "za")
                copy.sort((a, b) => b.name.localeCompare(a.name));
            return copy;
        })();
        renderStudents(sorted);
    };
    // closure-based debounce to reduce DOM churn while typing
    const debounced = (() => {
        let timer;
        return (fn, waitMs) => {
            if (timer)
                window.clearTimeout(timer);
            timer = window.setTimeout(fn, waitMs);
        };
    })();
    search.addEventListener("input", () => debounced(apply, 120));
    sort.addEventListener("change", apply);
    document.addEventListener("click", async (e) => {
        const target = e.target;
        const btn = target?.closest("button[data-student-id]");
        if (!btn)
            return;
        const id = btn.dataset.studentId;
        if (!id)
            return;
        btn.disabled = true;
        setText($("#profile"), "Loading verified profile...");
        try {
            const data = await apiFetch(`/employer/students/${id}`);
            renderProfile(data);
        }
        catch (err) {
            setText($("#profile"), err instanceof Error ? err.message : "Failed to load profile");
        }
        finally {
            btn.disabled = false;
        }
    });
    apiFetch("/employer/students")
        .then(({ students }) => {
        allStudents = students;
        apply();
    })
        .catch((err) => {
        renderStudents([]);
        setText($("#profile"), err instanceof Error ? err.message : "Failed to load students");
    });
};
init();
