/* ============================================================
   admin.js — панель владельца (страница admin.html).
   Работает вместе с database.js. Доступ защищён на стороне
   сервера: даже если открыть страницу, без входа и без правил
   Row Level Security (RLS) в Supabase ничего нельзя ни прочитать,
   ни изменить.
   ============================================================ */

const adminStatus = document.getElementById("admin-status");

/* ---------- Вход и выход ---------- */

function showPanel(isLoggedIn) {
    document.getElementById("admin-login").hidden = isLoggedIn;
    document.getElementById("admin-panel").hidden = !isLoggedIn;

    if (isLoggedIn) {
        const session = getSession();
        document.getElementById("admin-email").textContent = session.email;
        refreshAll();
    }
}

async function handleLogin(event) {
    event.preventDefault();
    const loginStatus = document.getElementById("login-status");
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    if (email === "" || password === "") {
        showMessage(loginStatus, "Введите почту и пароль.", "error");
        return;
    }

    showMessage(loginStatus, "Вход…", "info");

    try {
        await signIn(email, password);
        document.getElementById("login-password").value = "";
        hideMessage(loginStatus);
        showPanel(true);
    } catch (error) {
        showMessage(loginStatus, error.message, "error");
    }
}

function handleLogout() {
    signOut();
    showPanel(false);
}

function handleRequestError(error) {
    if (error.status === 401) {
        signOut();
        showPanel(false);
        showMessage(document.getElementById("login-status"), "Сеанс завершён. Войдите снова.", "info");
        return;
    }
    showMessage(adminStatus, "Операция не выполнена: " + error.message, "error");
}

/* ---------- Сообщения ---------- */

function formatDate(value) {
    return new Date(value).toLocaleString("ru-RU", { dateStyle: "short", timeStyle: "short" });
}

function createCell(text) {
    const cell = document.createElement("td");
    cell.textContent = text;
    return cell;
}

function createActionButton(text, handler, extraClass) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "button button-outline button-small " + (extraClass || "");
    button.textContent = text;
    button.addEventListener("click", handler);
    return button;
}

function createMessageRow(message) {
    const row = document.createElement("tr");
    row.append(
        createCell(formatDate(message.created_at)),
        createCell(message.name),
        createCell(message.email),
        createCell(message.subject),
        createCell(message.message + (message.extra ? "\n+ " + message.extra : ""))
    );

    const stateCell = document.createElement("td");
    stateCell.textContent = message.is_read ? "Прочитано" : "Новое";
    if (message.is_test) {
        const badge = document.createElement("span");
        badge.className = "badge-test";
        badge.textContent = "тест";
        stateCell.append(" ", badge);
    }
    row.append(stateCell);

    const actions = document.createElement("td");
    const group = document.createElement("div");
    group.className = "admin-actions";
    group.append(
        createActionButton(message.is_read ? "Не прочитано" : "Прочитано", function () {
            changeMessageState(message);
        }),
        createActionButton("Удалить", function () {
            removeMessage(message);
        }, "button-danger")
    );
    actions.append(group);
    row.append(actions);
    return row;
}

async function loadMessages() {
    const body = document.getElementById("messages-body");
    try {
        const messages = await getMessages();
        body.replaceChildren();
        messages.forEach(function (message) {
            body.append(createMessageRow(message));
        });
        document.getElementById("messages-count").textContent = "Сообщений: " + messages.length;
    } catch (error) {
        handleRequestError(error);
    }
}

async function changeMessageState(message) {
    try {
        await updateMessage(message.id, { is_read: !message.is_read });
        showMessage(adminStatus, "Статус сообщения обновлён.", "success");
        await loadMessages();
    } catch (error) {
        handleRequestError(error);
    }
}

async function removeMessage(message) {
    if (!confirm("Удалить сообщение от «" + message.name + "»? Это действие нельзя отменить.")) {
        return;
    }
    try {
        await deleteMessage(message.id);
        showMessage(adminStatus, "Сообщение удалено.", "success");
        await loadMessages();
    } catch (error) {
        handleRequestError(error);
    }
}

/* ---------- Словарь терминов ---------- */

function createTermRow(term) {
    const row = document.createElement("tr");
    row.append(createCell(term.term), createCell(term.category), createCell(term.description));

    const actions = document.createElement("td");
    const group = document.createElement("div");
    group.className = "admin-actions";
    group.append(
        createActionButton("Изменить", function () {
            fillTermForm(term);
        }),
        createActionButton("Удалить", function () {
            removeTerm(term);
        }, "button-danger")
    );
    actions.append(group);
    row.append(actions);
    return row;
}

async function loadAdminTerms() {
    const body = document.getElementById("terms-body");
    try {
        const terms = await getTerms();
        body.replaceChildren();
        terms.forEach(function (term) {
            body.append(createTermRow(term));
        });
        document.getElementById("terms-count").textContent = "Терминов: " + terms.length;
    } catch (error) {
        handleRequestError(error);
    }
}

function fillTermForm(term) {
    document.getElementById("term-id").value = term.id;
    document.getElementById("term-name").value = term.term;
    document.getElementById("term-category").value = term.category;
    document.getElementById("term-description").value = term.description;
    document.getElementById("term-submit").textContent = "Сохранить изменения";
    document.getElementById("term-cancel").hidden = false;
    document.getElementById("term-name").focus();
}

function resetTermForm() {
    document.getElementById("term-form").reset();
    document.getElementById("term-id").value = "";
    document.getElementById("term-submit").textContent = "Добавить термин";
    document.getElementById("term-cancel").hidden = true;
}

async function handleTermSubmit(event) {
    event.preventDefault();
    const id = document.getElementById("term-id").value;
    const term = {
        term: document.getElementById("term-name").value.trim(),
        category: document.getElementById("term-category").value,
        description: document.getElementById("term-description").value.trim()
    };

    if (term.term === "" || term.description.length < 10) {
        showMessage(adminStatus, "Укажите термин и описание (не короче 10 символов).", "error");
        return;
    }

    try {
        if (id === "") {
            await addTerm(term);
            showMessage(adminStatus, "Термин добавлен.", "success");
        } else {
            await updateTerm(id, term);
            showMessage(adminStatus, "Термин обновлён.", "success");
        }
        resetTermForm();
        await loadAdminTerms();
    } catch (error) {
        handleRequestError(error);
    }
}

async function removeTerm(term) {
    if (!confirm("Удалить термин «" + term.term + "»?")) {
        return;
    }
    try {
        await deleteTerm(term.id);
        showMessage(adminStatus, "Термин удалён.", "success");
        await loadAdminTerms();
    } catch (error) {
        handleRequestError(error);
    }
}

function refreshAll() {
    hideMessage(adminStatus);
    loadMessages();
    loadAdminTerms();
}

/* ---------- Запуск ---------- */

function initAdmin() {
    if (!isDatabaseConfigured()) {
        document.getElementById("admin-setup").hidden = false;
        document.getElementById("admin-login").hidden = true;
        return;
    }

    document.getElementById("admin-login-form").addEventListener("submit", handleLogin);
    document.getElementById("admin-logout").addEventListener("click", handleLogout);
    document.getElementById("admin-refresh").addEventListener("click", refreshAll);
    document.getElementById("term-form").addEventListener("submit", handleTermSubmit);
    document.getElementById("term-cancel").addEventListener("click", resetTermForm);

    showPanel(getSession() !== null);
}

initAdmin();
