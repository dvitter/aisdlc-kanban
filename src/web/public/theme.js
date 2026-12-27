// Applies the saved mode before the first paint. Dark is the default.
// The key and format are those of storage/appStorage.ts.
try {
  const saved = JSON.parse(localStorage.getItem("kanban.theme"));
  if (saved?.v === 1 && saved.data === "light") {
    document.documentElement.dataset.theme = "light";
  }
} catch {
  // Blocked storage or a corrupt value: keep the default.
}
