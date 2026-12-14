
// GET HTML ELEMENTS

const notesGrid = document.getElementById("notesGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

let allNotes = [];
let showBookmarksOnly = false;


// LOAD SAVED BOOKMARKS

let bookmarks = JSON.parse(
    localStorage.getItem("mysqlBookmarks") || "[]"
);


// ESCAPE HTML TEXT

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// LOAD PDF NOTES FROM JSON

async function loadNotes() {

    try {

        const response = await fetch("pdfs.json");

        if (!response.ok) {
            throw new Error("Unable to load pdfs.json");
        }

        allNotes = await response.json();

        updateStats();
        loadCategories();
        displayNotes(allNotes);

    } catch (error) {

        notesGrid.innerHTML = `
            <p class="empty-message">
                Unable to load notes.
                Please check pdfs.json and your PDF folder.
            </p>
        `;

        console.error(error);
    }
}


// UPDATE DASHBOARD STATISTICS

function updateStats() {

    document.getElementById("totalNotes").textContent =
        allNotes.length;

    document.getElementById("totalCategories").textContent =
        new Set(allNotes.map(note => note.category)).size;

    document.getElementById("totalBookmarks").textContent =
        bookmarks.length;
}


// LOAD CATEGORY FILTER

function loadCategories() {

    const categories = [
        ...new Set(allNotes.map(note => note.category))
    ];

    categoryFilter.innerHTML =
        '<option value="all">All Categories</option>';

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);

    });
}


// DISPLAY PDF CARDS

function displayNotes(notes) {

    if (notes.length === 0) {

        notesGrid.innerHTML = `
            <div class="empty-message">
                <h3>No notes found 😔</h3>
                <p>Try another search or category.</p>
            </div>
        `;

        return;
    }

    notesGrid.innerHTML = notes.map(note => {

        const index = allNotes.indexOf(note);

        const isBookmarked =
            bookmarks.includes(note.file);

        return `
            <div class="note-card">

                <div class="pdf-icon">📕</div>

                <h3>${escapeHTML(note.title)}</h3>

                <p>📂 ${escapeHTML(note.category)}</p>

                <div class="note-actions">

                    <button
                        data-action="open"
                        data-index="${index}">
                        Read Notes
                    </button>

                    <button
                        data-action="download"
                        data-index="${index}">
                        ⬇ Download
                    </button>

                    <button
                        class="bookmark"
                        data-action="bookmark"
                        data-index="${index}">
                        ${isBookmarked ? "★" : "☆"}
                    </button>

                </div>

            </div>
        `;

    }).join("");

}


// FILTER NOTES

function filterNotes() {

    const search = searchInput.value.toLowerCase().trim();

    const category = categoryFilter.value;

    const filtered = allNotes.filter(note => {

        const matchesSearch =
            note.title.toLowerCase().includes(search) ||
            note.category.toLowerCase().includes(search);

        const matchesCategory =
            category === "all" ||
            note.category === category;

        const matchesBookmark =
            !showBookmarksOnly ||
            bookmarks.includes(note.file);

        return matchesSearch &&
            matchesCategory &&
            matchesBookmark;

    });

    displayNotes(filtered);

}


// OPEN PDF IN NEW TAB

function openPDF(note) {

    const url = "pdfs/" +
        encodeURIComponent(note.file);

    window.open(url, "_blank", "noopener");

}


// DOWNLOAD PDF

function downloadPDF(note) {

    const link = document.createElement("a");

    link.href = "pdfs/" +
        encodeURIComponent(note.file);

    link.download = note.file;

    document.body.appendChild(link);

    link.click();

    link.remove();

}


// ADD OR REMOVE BOOKMARK

function toggleBookmark(note) {

    if (bookmarks.includes(note.file)) {

        bookmarks = bookmarks.filter(
            file => file !== note.file
        );

    } else {

        bookmarks.push(note.file);

    }

    localStorage.setItem(
        "mysqlBookmarks",
        JSON.stringify(bookmarks)
    );

    updateStats();
    filterNotes();

}


// HANDLE PDF CARD BUTTONS

notesGrid.addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const index = Number(button.dataset.index);

    const note = allNotes[index];

    if (!note) return;

    const action = button.dataset.action;

    if (action === "open") {
        openPDF(note);
    }

    if (action === "download") {
        downloadPDF(note);
    }

    if (action === "bookmark") {
        toggleBookmark(note);
    }

});


// SEARCH FUNCTION

searchInput.addEventListener("input", filterNotes);


// CATEGORY FILTER

categoryFilter.addEventListener("change", filterNotes);


// ALL NOTES LINK

document.getElementById("allNotesLink")
    .addEventListener("click", () => {

        showBookmarksOnly = false;

        document.getElementById("sectionTitle").textContent =
            "Your Study Materials";

        searchInput.value = "";
        categoryFilter.value = "all";

        filterNotes();

    });


// BOOKMARKS LINK

document.getElementById("bookmarksLink")
    .addEventListener("click", event => {

        event.preventDefault();

        showBookmarksOnly = true;

        document.getElementById("sectionTitle").textContent =
            "Your Bookmarks";

        searchInput.value = "";
        categoryFilter.value = "all";

        filterNotes();

    });


// HOME LINK

document.getElementById("homeLink")
    .addEventListener("click", event => {

        event.preventDefault();

        showBookmarksOnly = false;

        document.getElementById("sectionTitle").textContent =
            "Your Study Materials";

        searchInput.value = "";
        categoryFilter.value = "all";

        filterNotes();

    });


// DARK AND LIGHT MODE

const themeToggle = document.getElementById("themeToggle");

if (localStorage.getItem("mysqlTheme") === "dark") {

    document.body.classList.add("dark");

    themeToggle.textContent = "☀️";

}

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const isDark =
        document.body.classList.contains("dark");

    localStorage.setItem(
        "mysqlTheme",
        isDark ? "dark" : "light"
    );

    themeToggle.textContent =
        isDark ? "☀️" : "🌙";

});


// START WEBSITE

loadNotes();
