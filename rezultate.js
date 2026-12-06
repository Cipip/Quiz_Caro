const result = JSON.parse(sessionStorage.getItem("latestQuizResult") || "{}");
const statusElement = document.getElementById("save-status");

document.getElementById("person-name").textContent = result.name || "";
document.getElementById("result-text").textContent = result.resultText || "";
document.getElementById("total-text").textContent =
  result.total !== undefined ? `Punctaj total: ${result.total}` : "";
statusElement.textContent =
  localStorage.getItem("quizLastSaveStatus") || "Rezultatul se salvează automat.";

window.addEventListener("storage", (event) => {
  if (event.key === "quizLastSaveStatus") {
    statusElement.textContent = event.newValue || "";
  }
});
