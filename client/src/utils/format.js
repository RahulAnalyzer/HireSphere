export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '-');
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '-');
export const fmtSalary = (s) => {
  if (!s || (!s.min && !s.max)) return 'Not disclosed';
  const f = (n) => (n >= 100000 ? `${+(n / 100000).toFixed(1)}L` : n.toLocaleString('en-IN'));
  return `₹${f(s.min)} - ₹${f(s.max)} / yr`;
};
export const toInputDateTime = (d) => {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 16);
};
export const csv = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
export const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);
