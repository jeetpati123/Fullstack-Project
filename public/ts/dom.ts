export const $ = <T extends HTMLElement>(selector: string, parent: Document | HTMLElement = document) => {
  const el = parent.querySelector(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el as T;
};

export const setText = (el: HTMLElement, text: string) => {
  el.textContent = text;
};

export const escapeHtml = (input: string) =>
  input.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[m]!);

