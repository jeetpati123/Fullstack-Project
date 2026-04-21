export const $ = (selector, parent = document) => {
    const el = parent.querySelector(selector);
    if (!el)
        throw new Error(`Missing element: ${selector}`);
    return el;
};
export const setText = (el, text) => {
    el.textContent = text;
};
export const escapeHtml = (input) => input.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[m]);
