const viewModeStorageKey = "clubs:view-mode";
const viewModeButtons = document.querySelectorAll("[data-view-mode]");
const viewModeStatuses = document.querySelectorAll("[data-role-status]");

function setViewModeStatus(message) {
  viewModeStatuses.forEach((status) => {
    status.textContent = message;
  });
}

function applyViewMode(mode) {
  document.documentElement.dataset.viewMode = mode;

  viewModeButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.viewMode === mode));
  });

  document.dispatchEvent(new CustomEvent("club-view-change"));
}

let viewMode = "student";

try {
  viewMode = localStorage.getItem(viewModeStorageKey) === "teacher" ? "teacher" : "student";
} catch (error) {
  if (!(error instanceof DOMException)) {
    throw error;
  }

  setViewModeStatus("View selection will reset when you leave this page.");
}

applyViewMode(viewMode);

viewModeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedMode = button.dataset.viewMode;
    applyViewMode(selectedMode);

    try {
      localStorage.setItem(viewModeStorageKey, selectedMode);
      setViewModeStatus("");
    } catch (error) {
      if (!(error instanceof DOMException)) {
        throw error;
      }

      setViewModeStatus("View selection will reset when you leave this page.");
    }
  });
});
