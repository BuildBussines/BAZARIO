const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const now = new Date();
export const LABELS = Array.from({ length: 12 }, (_, i) => MON[new Date(now.getFullYear(), now.getMonth() - (11 - i), 1).getMonth()]);
export const monthly = (rows) => { const out = Array(12).fill(0); rows.forEach((r) => { const d = new Date(r.created_at); const k = (now.getFullYear() - d.getFullYear()) * 12 + now.getMonth() - d.getMonth(); if (k >= 0 && k < 12) out[11 - k]++; }); return out; };
export const fmt = (d) => new Date(d).toLocaleDateString();
