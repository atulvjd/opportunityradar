export const pretty = (s = "") => s.replaceAll("_", " ").replaceAll(".", " · ");
export const formatDate = (s, short = false) =>
  s
    ? new Date(s).toLocaleDateString("en-IN", {
        day: "numeric",
        month: short ? "short" : "long",
        ...(short ? {} : { year: "numeric" }),
      })
    : "Not verified";
export const relative = (s) => {
  if (!s) return "Not yet";
  const m = Math.max(0, (Date.now() - new Date(s)) / 60000);
  return m < 1
    ? "Just now"
    : m < 60
      ? `${Math.floor(m)}m ago`
      : m < 1440
        ? `${Math.floor(m / 60)}h ago`
        : `${Math.floor(m / 1440)}d ago`;
};
export const daysLeft = (s) => (s ? Math.ceil((new Date(s) - Date.now()) / 86400000) : null);
