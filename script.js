const questions = [
  {
    text: "Care e culoarea ta preferata",
    answers: [
      { option: "a", text: "ddd", points: 3 },
      { option: "b", text: "rrr", points: 5 },
      { option: "c", text: "eee", points: 7 }
    ]
  },
  {
    text: "cum te cheama",
    answers: [
      { option: "a", text: "dt", points: 3 },
      { option: "b", text: "rdr", points: 5 },
      { option: "c", text: "iki", points: 7 }
    ]
  },
  {
    text: "Care e culoarea ta preferata 2",
    answers: [
      { option: "a", text: "ddd", points: 3 },
      { option: "b", text: "rrr", points: 5 },
      { option: "c", text: "eee", points: 7 }
    ]
  },
  {
    text: "cum te cheama 3",
    answers: [
      { option: "a", text: "dt", points: 3 },
      { option: "b", text: "rdr", points: 5 },
      { option: "c", text: "iki", points: 7 }
    ]
  }
];

const RESULT_FILE_NAME = "Rezultate.xlsx";
const RESULT_STORAGE_KEY = "quizResultRows";
const SAVE_STATUS_KEY = "quizLastSaveStatus";
const DIRECTORY_DATABASE = "quiz-file-access";
const DIRECTORY_STORE = "handles";
const DIRECTORY_HANDLE_KEY = "results-folder";

let currentQuestion = 0;
let resultsDirectory = null;
const chosenAnswers = [];

const startScreen = document.getElementById("start-screen");
const startButton = document.getElementById("start-button");
const startMessage = document.getElementById("start-message");
const quizLayout = document.querySelector(".quiz-layout");
const footer = document.querySelector(".footer-bar");
const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers");
const nextButton = document.getElementById("next-button");
const nameInput = document.getElementById("person-name");
const validationMessage = document.getElementById("validation-message");
const questionCounter = document.getElementById("question-counter");

nameInput.value = "";
quizLayout.hidden = true;
footer.hidden = true;
questionCounter.textContent = questions.map((_, index) => index + 1).join(",");

function openDirectoryDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DIRECTORY_DATABASE, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(DIRECTORY_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getStoredDirectory() {
  const database = await openDirectoryDatabase();
  return new Promise((resolve, reject) => {
    const request = database
      .transaction(DIRECTORY_STORE, "readonly")
      .objectStore(DIRECTORY_STORE)
      .get(DIRECTORY_HANDLE_KEY);
    request.onsuccess = () => {
      database.close();
      resolve(request.result || null);
    };
    request.onerror = () => {
      database.close();
      reject(request.error);
    };
  });
}

async function storeDirectory(handle) {
  const database = await openDirectoryDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(DIRECTORY_STORE, "readwrite");
    transaction.objectStore(DIRECTORY_STORE).put(handle, DIRECTORY_HANDLE_KEY);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error);
    };
  });
}

async function requestResultsDirectory() {
  if (!window.showDirectoryPicker) {
    throw new Error("Browserul nu permite salvarea directă în folder. Deschide quizul în Microsoft Edge sau Chrome.");
  }

  let directory = await getStoredDirectory();
  if (directory) {
    let permission = await directory.queryPermission({ mode: "readwrite" });
    if (permission !== "granted") {
      permission = await directory.requestPermission({ mode: "readwrite" });
    }
    if (permission === "granted") return directory;
  }

  directory = await window.showDirectoryPicker({
    id: "quiz-results-folder",
    mode: "readwrite"
  });
  await storeDirectory(directory);
  return directory;
}

startButton.addEventListener("click", async () => {
  startButton.disabled = true;
  startMessage.textContent = "Selectează folderul D:\\Caro Doc\\visual studio\\quiz caro proba pentru salvarea rezultatelor.";

  try {
    resultsDirectory = await requestResultsDirectory();
    currentQuestion = 0;
    chosenAnswers.length = 0;
    nameInput.value = "";
    validationMessage.textContent = "";
    renderQuestion();
    startScreen.hidden = true;
    quizLayout.hidden = false;
    footer.hidden = false;
    nameInput.focus();
  } catch (error) {
    if (error.name !== "AbortError") {
      startMessage.textContent = `Nu s-a putut activa salvarea automată: ${error.message}`;
    } else {
      startMessage.textContent = "Alege folderul pentru a începe quizul și a salva automat rezultatul.";
    }
  } finally {
    startButton.disabled = false;
  }
});

function renderQuestion() {
  const question = questions[currentQuestion];
  questionText.textContent = `${currentQuestion + 1}.${question.text}`;
  answersContainer.innerHTML = "";

  question.answers.forEach((answer) => {
    const label = document.createElement("label");
    label.className = "answer-option";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "answer";
    radio.value = answer.option;
    radio.dataset.answer = answer.text;
    radio.dataset.points = answer.points;

    const text = document.createElement("span");
    text.textContent = `${answer.option}.${answer.text}`;

    label.append(radio, text);
    answersContainer.appendChild(label);
  });

  validationMessage.textContent = "";
}

nextButton.addEventListener("click", () => {
  const name = nameInput.value.trim();
  if (!name) {
    validationMessage.textContent = "Introdu numele.";
    nameInput.focus();
    return;
  }

  const selected = answersContainer.querySelector('input[name="answer"]:checked');
  if (!selected) {
    validationMessage.textContent = "Alege un răspuns.";
    return;
  }

  chosenAnswers[currentQuestion] = {
    question: questions[currentQuestion].text,
    option: selected.value,
    answer: selected.dataset.answer,
    points: Number(selected.dataset.points)
  };

  if (currentQuestion < questions.length - 1) {
    currentQuestion += 1;
    renderQuestion();
  } else {
    finishQuiz();
  }
});

function getResultText(total) {
  if (total >= 12 && total <= 17) return "Esti verde";
  if (total >= 18 && total <= 23) return "Esti albastru";
  if (total >= 24 && total <= 29) return "Esti negru";
  if (total >= 30 && total <= 36) return "Esti alb";
  return "Punctaj in afara intervalelor";
}

function getSavedRows() {
  try {
    return JSON.parse(localStorage.getItem(RESULT_STORAGE_KEY) || "[]");
  } catch (error) {
    throw new Error(`Nu s-au putut citi rezultatele salvate: ${error.message}`);
  }
}

function makeResultRow(name, total, resultText) {
  return {
    Nume: name,
    "Punctaj 1": chosenAnswers[0]?.points || 0,
    "Punctaj 2": chosenAnswers[1]?.points || 0,
    "Punctaj 3": chosenAnswers[2]?.points || 0,
    "Punctaj 4": chosenAnswers[3]?.points || 0,
    Total: total,
    Rezultat: resultText,
    Data: new Date().toLocaleString("ro-RO")
  };
}

function createWorkbook(rows) {
  if (!window.XLSX) {
    throw new Error("Nu s-a încărcat biblioteca Excel. Verifică conexiunea la internet și reîncarcă pagina.");
  }

  const headers = [
    "Nume", "Punctaj 1", "Punctaj 2", "Punctaj 3",
    "Punctaj 4", "Total", "Rezultat", "Data"
  ];
  const worksheet = XLSX.utils.json_to_sheet(rows, { header: headers });
  worksheet["!cols"] = [
    { wch: 24 }, { wch: 12 }, { wch: 12 }, { wch: 12 },
    { wch: 12 }, { wch: 12 }, { wch: 28 }, { wch: 22 }
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Rezultate");
  return workbook;
}

async function saveResultsFile(rows) {
  const workbook = createWorkbook(rows);
  const fileHandle = await resultsDirectory.getFileHandle(RESULT_FILE_NAME, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(XLSX.write(workbook, { bookType: "xlsx", type: "array" }));
  await writable.close();
}

async function finishQuiz() {
  const total = chosenAnswers.reduce((sum, item) => sum + item.points, 0);
  const name = nameInput.value.trim();
  const resultText = getResultText(total);
  const row = makeResultRow(name, total, resultText);

  try {
    const rows = [...getSavedRows(), row];
    localStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(rows));
    sessionStorage.setItem("latestQuizResult", JSON.stringify({
      name,
      total,
      resultText,
      answers: chosenAnswers
    }));
    localStorage.setItem(SAVE_STATUS_KEY, "Se salvează automat rezultatul în Rezultate.xlsx...");
    window.open("rezultate.html", "_blank");
    await saveResultsFile(rows);
    localStorage.setItem(SAVE_STATUS_KEY, "Rezultatul a fost salvat în Rezultate.xlsx.");
  } catch (error) {
    localStorage.setItem(SAVE_STATUS_KEY, `Eroare la salvarea automată: ${error.message}`);
  }
}
