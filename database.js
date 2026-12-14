/* ============================================================
   database.js — работа с настоящей базой данных Supabase.
   Используется обычный fetch к REST API, без сторонних библиотек.

   Таблицы (см. sql/database-schema.sql):
   - messages        — сообщения из формы (видит и меняет только владелец)
   - glossary_terms  — словарь терминов (читают все, меняет только владелец)

   Файл содержит:
   1. Общие функции запросов (используются и в admin.js)
   2. Словарь терминов на странице «Данные»: загрузка, поиск, фильтр, сортировка
   3. Форму обратной связи на странице «Контакты»
   ============================================================ */

const SESSION_KEY = "camille-admin-session";

/* ---------- 1. Общие функции ---------- */

function isDatabaseConfigured() {
    const urlIsSet = typeof SUPABASE_URL === "string" && SUPABASE_URL.startsWith("https://");
    const keyIsSet = typeof SUPABASE_ANON_KEY === "string" && SUPABASE_ANON_KEY.length > 20
        && !SUPABASE_ANON_KEY.startsWith("PASTE_");
    return urlIsSet && keyIsSet;
}

function getSession() {
    try {
        return JSON.parse(sessionStorage.getItem(SESSION_KEY));
    } catch (error) {
        return null;
    }
}

function saveSession(session) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
}

function buildHeaders(extraHeaders) {
    const headers = {
        "apikey": SUPABASE_ANON_KEY,
        "Content-Type": "application/json"
    };
    const session = getSession();
    if (session && session.accessToken) {
        headers["Authorization"] = "Bearer " + session.accessToken;
    }
    return Object.assign(headers, extraHeaders || {});
}

async function sendRequest(path, method, body, extraHeaders) {
    const response = await fetch(SUPABASE_URL + path, {
        method: method,
        headers: buildHeaders(extraHeaders),
        body: body ? JSON.stringify(body) : undefined
    });

    if (!response.ok) {
        const error = new Error("Ошибка запроса: " + response.status);
        error.status = response.status;
        throw error;
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

/* Таблица glossary_terms */

function getTerms() {
    return sendRequest("/rest/v1/glossary_terms?select=*&order=term.asc", "GET");
}

function addTerm(term) {
    return sendRequest("/rest/v1/glossary_terms", "POST", term, { "Prefer": "return=minimal" });
}

function updateTerm(id, term) {
    return sendRequest("/rest/v1/glossary_terms?id=eq." + id, "PATCH", term, { "Prefer": "return=minimal" });
}

function deleteTerm(id) {
    return sendRequest("/rest/v1/glossary_terms?id=eq." + id, "DELETE", null, { "Prefer": "return=minimal" });
}

/* Таблица messages */

function addMessage(message) {
    return sendRequest("/rest/v1/messages", "POST", message, { "Prefer": "return=minimal" });
}

function getMessages() {
    return sendRequest("/rest/v1/messages?select=*&order=created_at.desc", "GET");
}

function updateMessage(id, changes) {
    return sendRequest("/rest/v1/messages?id=eq." + id, "PATCH", changes, { "Prefer": "return=minimal" });
}

function deleteMessage(id) {
    return sendRequest("/rest/v1/messages?id=eq." + id, "DELETE", null, { "Prefer": "return=minimal" });
}

/* Вход владельца (Supabase Auth) */

async function signIn(email, password) {
    const response = await fetch(SUPABASE_URL + "/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: { "apikey": SUPABASE_ANON_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password })
    });

    if (!response.ok) {
        throw new Error("Неверная почта или пароль");
    }

    const data = await response.json();
    saveSession({ accessToken: data.access_token, email: data.user.email });
}

function signOut() {
    clearSession();
}

/* Показ сообщений пользователю */

function showMessage(box, text, type) {
    if (!box) {
        return;
    }
    box.textContent = text;
    box.className = "message-box is-visible is-" + type;
}

function hideMessage(box) {
    if (box) {
        box.className = "message-box";
        box.textContent = "";
    }
}

/* ---------- 2. Словарь терминов (страница «Данные») ---------- */

let allTerms = [];

function createTermItem(term) {
    const item = document.createElement("li");
    item.className = "data-item";

    const head = document.createElement("div");
    const title = document.createElement("h3");
    title.className = "data-term";
    title.textContent = term.term;
    const group = document.createElement("span");
    group.className = "data-group";
    group.textContent = term.category;
    head.append(title, group);

    const description = document.createElement("p");
    description.textContent = term.description;

    item.append(head, description);
    return item;
}

function getVisibleTerms() {
    const searchText = document.getElementById("glossary-search").value.trim().toLowerCase();
    const category = document.getElementById("glossary-category").value;
    const sortMode = document.getElementById("glossary-sort").value;

    const filtered = allTerms.filter(function (term) {
        const matchesText = (term.term + " " + term.description).toLowerCase().includes(searchText);
        const matchesCategory = category === "all" || term.category === category;
        return matchesText && matchesCategory;
    });

    filtered.sort(function (first, second) {
        if (sortMode === "za") {
            return second.term.localeCompare(first.term, "ru");
        }
        if (sortMode === "new") {
            return new Date(second.created_at) - new Date(first.created_at);
        }
        return first.term.localeCompare(second.term, "ru");
    });

    return filtered;
}

function renderTerms() {
    const list = document.getElementById("glossary-list");
    const status = document.getElementById("glossary-status");
    const terms = getVisibleTerms();

    list.replaceChildren();
    terms.forEach(function (term) {
        list.append(createTermItem(term));
    });

    if (allTerms.length > 0 && terms.length === 0) {
        showMessage(status, "По вашему запросу ничего не найдено.", "info");
    } else if (allTerms.length > 0) {
        showMessage(status, "Данные успешно загружены. Показано записей: " + terms.length + " из " + allTerms.length + ".", "success");
    }
}

async function loadTerms() {
    const status = document.getElementById("glossary-status");

    if (!isDatabaseConfigured()) {
        showMessage(status, "База данных ещё не подключена: в файле js/config.js нужно указать адрес проекта Supabase и публичный ключ. Подробности в README.md.", "info");
        return;
    }

    showMessage(status, "Загрузка данных…", "info");

    try {
        allTerms = await getTerms();
    } catch (error) {
        showMessage(status, "Не удалось получить данные. Проверьте подключение к интернету и настройки базы.", "error");
        return;
    }

    if (allTerms.length === 0) {
        showMessage(status, "Записей пока нет.", "info");
        return;
    }

    renderTerms();
}

function initGlossary() {
    const list = document.getElementById("glossary-list");
    if (!list) {
        return;
    }

    ["glossary-search", "glossary-category", "glossary-sort"].forEach(function (id) {
        const element = document.getElementById(id);
        element.addEventListener("input", renderTerms);
        element.addEventListener("change", renderTerms);
    });

    loadTerms();
}

/* ---------- 3. Форма обратной связи (страница «Контакты») ---------- */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setFieldError(fieldId, text) {
    const field = document.getElementById(fieldId);
    const error = document.getElementById(fieldId + "-error");
    field.classList.toggle("field-invalid", text !== "");
    field.setAttribute("aria-invalid", text !== "" ? "true" : "false");
    error.textContent = text;
}

function validateContactForm() {
    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const subject = document.getElementById("contact-subject").value.trim();
    const message = document.getElementById("contact-message").value.trim();
    let isValid = true;

    setFieldError("contact-name", "");
    setFieldError("contact-email", "");
    setFieldError("contact-subject", "");
    setFieldError("contact-message", "");

    if (name.length < 2) {
        setFieldError("contact-name", "Введите имя (не короче 2 символов).");
        isValid = false;
    }
    if (!EMAIL_PATTERN.test(email)) {
        setFieldError("contact-email", "Введите корректную электронную почту.");
        isValid = false;
    }
    if (subject === "") {
        setFieldError("contact-subject", "Выберите тему обращения.");
        isValid = false;
    }
    if (message.length < 10) {
        setFieldError("contact-message", "Сообщение должно содержать не менее 10 символов.");
        isValid = false;
    }

    return isValid;
}

async function handleContactSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const status = document.getElementById("contact-status");
    const button = document.getElementById("contact-submit");

    hideMessage(status);

    /* Скрытое поле-ловушка для роботов: человек его не заполняет */
    if (document.getElementById("contact-website").value !== "") {
        return;
    }

    if (!validateContactForm()) {
        showMessage(status, "Проверьте поля, отмеченные ошибкой.", "error");
        return;
    }

    if (!isDatabaseConfigured()) {
        showMessage(status, "Отправка пока недоступна: база данных ещё не подключена (см. README.md).", "info");
        return;
    }

    button.disabled = true;
    button.textContent = "Отправка…";

    try {
        await addMessage({
            name: document.getElementById("contact-name").value.trim(),
            email: document.getElementById("contact-email").value.trim(),
            subject: document.getElementById("contact-subject").value.trim(),
            message: document.getElementById("contact-message").value.trim(),
            extra: document.getElementById("contact-extra").value.trim() || null
        });
        form.reset();
        showMessage(status, "Спасибо! Сообщение отправлено.", "success");
    } catch (error) {
        showMessage(status, "Не удалось отправить сообщение. Попробуйте ещё раз позже.", "error");
    }

    button.disabled = false;
    button.textContent = "Отправить сообщение";
}

function initContactForm() {
    const form = document.getElementById("contact-form");
    if (form) {
        form.addEventListener("submit", handleContactSubmit);
    }
}

initGlossary();
initContactForm();
