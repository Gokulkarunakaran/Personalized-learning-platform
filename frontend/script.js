const titleInput = document.getElementById("noteTitle");
const contentInput = document.getElementById("noteContent");
const addBtn = document.getElementById("addNoteBtn");
const notesList = document.getElementById("notesList");

let notes = JSON.parse(localStorage.getItem("notes")) || [];

function showNotes(list) {
    const showList = list || notes;
    document.getElementById("noteCount").textContent = "Total notes: " + notes.length;
    notesList.innerHTML = "";
    if (showList.length === 0) { 
        notesList.innerHTML = "<p>No notes yet. Add your first note.</p>";
    }
    showList.forEach(function (note) {
        const noteDiv = document.createElement("div");
        noteDiv.innerHTML = "<h3>" + note.title + "</h3><p>" + note.content + "</p>";
        const dateText = document.createElement("p");
        dateText.textContent = note.created_at ? new Date(note.created_at).toLocaleString() : "";
        noteDiv.appendChild(dateText);
        const wordText = document.createElement("p");
        wordText.textContent = "Words: " + note.content.trim().split(/\s+/).length;
        noteDiv.appendChild(wordText);
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.onclick = function () {
            deleteNote(note.id);
        };
        noteDiv.appendChild(deleteBtn);
        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.onclick = function () {
            editNote(note);
        };
        noteDiv.appendChild(editBtn);
        notesList.appendChild(noteDiv);
    });
}

addBtn.addEventListener("click", function () {
    const title = titleInput.value;
    const content = contentInput.value;

    if (title === "" || content === "") {
        alert("Please fill title and notes");
        return;
    }

    notes.push({ title: title, content: content });
    localStorage.setItem("notes", JSON.stringify(notes));
   fetch("/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: title, content: content, userId: localStorage.getItem("userId") })
    });
    showNotes();

    titleInput.value = "";
    contentInput.value = "";
});

showNotes();
const questionInput = document.getElementById("questionInput");
const askBtn = document.getElementById("askBtn");
const answerBox = document.getElementById("answerBox");
questionInput.addEventListener("Keydown", function (e) {
    if (e.key === "Enter") {
        askBtn.click();
    }
})
askBtn.addEventListener("click", function () {
    const question = questionInput.value.toLowerCase();
    const keywords = question.split(" ").filter(function (word) {
        return word.length > 2;
    });
const synonyms = {
        store: ["stores", "storage", "save", "data"],
        data: ["information", "records", "tables"],
        manage: ["manages", "handles", "controls"],
        query: ["search", "sql", "retrieve"],
        information: ["data", "tables"],
        saved: ["stores", "data"]
    };
    keywords.slice().forEach(function (word) {
        if (synonyms[word]) {
            synonyms[word].forEach(function (s) { keywords.push(s); });
        }
    });
    let bestSentence = "";
    let bestTitle = "";
    let bestScore = 0;
let results = [];
    notes.forEach(function (note) {
        const sentences = note.content.split(".");
        sentences.forEach(function (sentence) {
            let score = 0;
            keywords.forEach(function (word) {
                if (sentence.toLowerCase().includes(word)) {
                    score = score + 1;
                }
            });
if (score > 0) {
                results.push({ score: score, sentence: sentence, title: note.title });
            }
              
        });
    });

   results.sort(function (a, b) { return b.score - a.score; });
    if (results.length === 0) {
        answerBox.innerHTML = "<p>This topic is not covered in your notes.</p>";
    } else {
        answerBox.innerHTML = "<h3>Answer</h3>";
        results.slice(0, 3).forEach(function (r) {
            answerBox.innerHTML += "<p>" + r.sentence.trim() + ".</p><p><b>Evidence:</b> " + r.title + "</p>";
        });
    }
});
const quizLevel = document.getElementById("quizLevel");
const quizQuestion = document.getElementById("quizQuestion");
const quizOptions = document.getElementById("quizOptions");
const startQuizBtn = document.getElementById("startQuizBtn");
const quizResult = document.getElementById("quizResult");

const questions = {
    easy: {
        question: "What does DBMS store data in?",
        options: ["Tables", "Images", "Videos", "Songs"],
        answer: 0
    },
    medium: {
        question: "Which language is used to query a database?",
        options: ["HTML", "SQL", "CSS", "Python"],
        answer: 1
    },
    hard: {
        question: "Which normal form removes transitive dependency?",
        options: ["1NF", "2NF", "3NF", "BCNF"],
        answer: 2
    }
};

let level = "easy";

function showQuiz() {
    const q = questions[level];
    quizLevel.textContent = "Level: " + level;
    quizQuestion.textContent = q.question;
    quizOptions.innerHTML = "";

    q.options.forEach(function (option, index) {
        const btn = document.createElement("button");
        btn.textContent = option;
        btn.style.margin = "5px";
        btn.addEventListener("click", function () {
            if (index === q.answer) {
                quizResult.textContent = "Correct!";
                correctCount = correctCount + 1;
                totalCount = totalCount + 1;
                updateProgress();
                if (level === "easy") level = "medium";
                else if (level === "medium") level = "hard";
            } else {
                quizResult.textContent = "Wrong. Try again.";
                totalCount = totalCount + 1;
                updateProgress();
                if (level === "hard") level = "medium";
                else if (level === "medium") level = "easy";
            }
            showQuiz();
        });
        quizOptions.appendChild(btn);
    });
}

startQuizBtn.addEventListener("click", showQuiz);
const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");
let correctCount = 0;
let totalCount = 0;

function updateProgress() {
    progressText.textContent = "Quiz score: " + correctCount + " / " + totalCount;
    let percent = 0;
    if (totalCount > 0) {
        percent = (correctCount / totalCount) * 100;
    }
    progressBar.style.width = percent + "%";
    fetch("/quiz-score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: localStorage.getItem("userId"), score: correctCount, total: totalCount })
    });
}
function loadNotesFromBackend() {
    fetch("/notes?userId=" + (localStorage.getItem("userId") || 0))
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            notes = data;
            showNotes();
        });
}

loadNotesFromBackend();
function deleteNote(id) {
    const sure = confirm("Delete this note?");
    if (!sure) {
        return;
    }
    fetch("/notes/" + id, {
        method: "DELETE"
    }).then(function () {
        loadNotesFromBackend();
    });
}
function editNote(note) {
    const newTitle = prompt("Edit title", note.title);
    if (newTitle === null) {
        return;
    }
    const newContent = prompt("Edit content", note.content);
    if (newContent === null) {
        return;
    }
    fetch("/notes/" + note.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, content: newContent })
    }).then(function () {
        loadNotesFromBackend();
    });
}
const searchInput = document.getElementById("searchInput");
searchInput.addEventListener("input", function () {
    const word = searchInput.value.toLowerCase();
    const result = notes.filter(function (note) {
        return note.title.toLowerCase().includes(word) ||
            note.content.toLowerCase().includes(word);
    });
    showNotes(result);
});
const darkBtn = document.getElementById("darkBtn");
darkBtn.onclick = function () {
    document.body.classList.toggle("dark");
};
const noteQuizBtn = document.getElementById("noteQuizBtn");
noteQuizBtn.onclick = function () {
    if (notes.length < 2) {
        quizResult.textContent = "Add at least 2 notes first";
        return;
    }
    const randomIndex = Math.floor(Math.random() * notes.length);
    const correctNote = notes[randomIndex];
    quizQuestion.textContent = "Which note is this? " + correctNote.content;
    quizOptions.innerHTML = "";
    notes.forEach(function (note) {
        const optionBtn = document.createElement("button");
        optionBtn.textContent = note.title;
        optionBtn.onclick = function () {
            if (note.title === correctNote.title) {
                quizResult.textContent = "Correct!";
            } else {
                quizResult.textContent = "Wrong. Answer: " + correctNote.title;
            }
        };
        quizOptions.appendChild(optionBtn);
    });
};
const clearAllBtn = document.getElementById("clearAllBtn");
clearAllBtn.onclick = function () {
    const sure = confirm("Delete all notes?");
    if (!sure) {
        return;
    }
    fetch("/notes?userId=" + localStorage.getItem("userId"), {   
        method: "DELETE"
    }).then(function () {
        loadNotesFromBackend();
    });
};
const copyBtn = document.getElementById("copyBtn");
copyBtn.onclick = function () {
    navigator.clipboard.writeText(answerBox.textContent);
    copyBtn.textContent = "Copied!";
};
const sortBtn = document.getElementById("sortBtn");
sortBtn.onclick = function () {
    notes.sort(function (a, b) {
        return a.title.localeCompare(b.title);
    });
    showNotes();
};
const downloadBtn = document.getElementById("downloadBtn");
downloadBtn.onclick = function () {
    let text = "";
    notes.forEach(function (note) {
        text = text + note.title + "\n" + note.content + "\n\n";
    });
    const blob = new Blob([text], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "my-notes.txt";
    link.click();
};
const fileInput = document.getElementById("fileInput");
fileInput.onchange = function () {
    const file = fileInput.files[0];
    const reader = new FileReader();
    reader.onload = function () {
        fetch("/notes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: file.name, content: reader.result })
            ,userId:
            localStorage.getItem("userId")
        }).then(function () {
            loadNotesFromBackend();
        });
    };
    reader.readAsText(file);
};
const authName = document.getElementById("authName");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const authMsg = document.getElementById("authMsg");
document.getElementById("registerBtn").onclick = function () {
    fetch("/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: authName.value, email: authEmail.value, password: authPassword.value })
    }).then(function (r) { return r.json(); }).then(function (d) {
        authMsg.textContent = d.message || d.error;
    });
};
document.getElementById("loginBtn").onclick = function () {
    fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail.value, password: authPassword.value })
    }).then(function (r) { return r.json(); }).then(function (d) {
        if (d.id) {
            localStorage.setItem("userId", d.id);
            localStorage.setItem("userName", d.name);
            authMsg.textContent = "Welcome " + d.name;
            showApp();
            loadNotesFromBackend();
        } else {
            authMsg.textContent = d.error;
        }
    });
};
function showApp() {
    const loggedIn = localStorage.getItem("userId");
    document.getElementById("authSection").classList.toggle("hidden", !!loggedIn);
    document.getElementById("notesSection").classList.toggle("hidden", !loggedIn);
    document.getElementById("askSection").classList.toggle("hidden", !loggedIn);
    document.getElementById("quizSection").classList.toggle("hidden", !loggedIn);
    document.getElementById("progressSection").classList.toggle("hidden", !loggedIn);
    document.getElementById("WelcomeText").textContent = loggedIn ? "Welcome, " + localStorage.getItem("userName"): "";
}
showApp();
document.getElementById("logoutBtn").onclick = function () {
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    showApp();
};
const pdfInput = document.getElementById("pdfInput");
pdfInput.addEventListener("change", function () {
    const formData = new FormData();
    formData.append("pdf", pdfInput.files[0]);
    formData.append("userId", localStorage.getItem("userId"));
    fetch("/upload-pdf", {
        method: "POST",
        body: formData
    }).then(function (r) { return r.json(); }).then(function (d) {
        alert(d.message || d.error);
        loadNotesFromBackend();
    });
});

document.getElementById("sampleBtn").onclick = function () {
    if (notes.some(function (n) { return n.title === "DBMS"; })) {
    alert("Sample notes already added");
    return;
}
    const samples = [
        { title: "DBMS", content: "DBMS stores data in tables. SQL is used to query a database." },
        { title: "Operating System", content: "An operating system manages CPU, memory and files. Process scheduling decides which process runs next." }
    ];
    samples.forEach(function (note) {
        fetch("/notes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: note.title, content: note.content, userId: localStorage.getItem("userId") })
        }).then(function () { loadNotesFromBackend(); });
    });
};
function loadQuizScore() {
    fetch("/quiz-score?userId=" + (localStorage.getItem("userId") || 0))
        .then(function (r) { return r.json(); })
        .then(function (d) {
            correctCount = d.score || 0;
            totalCount = d.total || 0;
            progressText.textContent = "Quiz score: " + correctCount + " / " + totalCount;
            progressBar.style.width = totalCount > 0 ? (correctCount / totalCount) * 100 + "%" : "0%";
        });
}
loadQuizScore();