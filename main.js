/* ============================================================
   main.js — общая логика сайта CAMILLE.
   1. Переключение темы        2. Мобильное меню и выпадающие списки
   3. Появление блоков         4. Поиск, фильтр и сортировка работ
   5. Раскрытие работ          6. Кнопки копирования кода
   7. Демонстрации (вкладки, счётчик)
   8. Лёгкий параллакс декора на главной
   ============================================================ */

/* ---------- 1. Переключение темы ---------- */

function getCurrentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function updateThemeButton() {
    const button = document.getElementById("theme-toggle");
    if (!button) {
        return;
    }
    const isDark = getCurrentTheme() === "dark";
    button.textContent = isDark ? "☀" : "☾";
    button.setAttribute("aria-label", isDark ? "Включить светлую тему" : "Включить тёмную тему");
    button.setAttribute("aria-pressed", String(isDark));
}

function toggleTheme() {
    const nextTheme = getCurrentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nextTheme);

    try {
        localStorage.setItem("camille-theme", nextTheme);
    } catch (error) {
        /* Если хранилище недоступно, тема просто не запомнится */
    }

    updateThemeButton();
}

function initTheme() {
    const button = document.getElementById("theme-toggle");
    if (button) {
        button.addEventListener("click", toggleTheme);
    }
    updateThemeButton();
}

/* ---------- 2. Мобильное меню и выпадающие списки ---------- */

function closeAllDropdowns() {
    document.querySelectorAll(".nav-item.is-open").forEach(function (item) {
        item.classList.remove("is-open");
        item.querySelector(".nav-toggle-sub").setAttribute("aria-expanded", "false");
    });
}

function closeMenu() {
    const nav = document.getElementById("site-nav");
    const button = document.getElementById("menu-button");
    if (nav && button) {
        nav.classList.remove("is-open");
        button.setAttribute("aria-expanded", "false");
        button.textContent = "☰";
        document.body.style.overflow = "";
    }
}

function toggleMenu() {
    const nav = document.getElementById("site-nav");
    const button = document.getElementById("menu-button");
    const isOpen = nav.classList.toggle("is-open");
    button.setAttribute("aria-expanded", String(isOpen));
    button.textContent = isOpen ? "✕" : "☰";
    document.body.style.overflow = isOpen ? "hidden" : "";
}

function initMenu() {
    const menuButton = document.getElementById("menu-button");
    if (menuButton) {
        menuButton.addEventListener("click", toggleMenu);
    }

    document.querySelectorAll(".nav-toggle-sub").forEach(function (toggle) {
        toggle.addEventListener("click", function () {
            const item = toggle.parentElement;
            const willOpen = !item.classList.contains("is-open");
            closeAllDropdowns();
            item.classList.toggle("is-open", willOpen);
            toggle.setAttribute("aria-expanded", String(willOpen));
        });
    });

    document.addEventListener("click", function (event) {
        if (!event.target.closest(".nav-item")) {
            closeAllDropdowns();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeAllDropdowns();
            closeMenu();
        }
    });

    document.querySelectorAll(".nav a").forEach(function (link) {
        link.addEventListener("click", closeMenu);
    });
}

/* ---------- 3. Появление блоков при прокрутке ---------- */

function initReveal() {
    const blocks = document.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {
        blocks.forEach(function (block) {
            block.classList.add("is-visible");
        });
        return;
    }

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    blocks.forEach(function (block) {
        observer.observe(block);
    });
}

/* ---------- 4. Поиск, фильтр и сортировка работ ---------- */

function getWorkItems() {
    return Array.from(document.querySelectorAll(".works-item"));
}

function sortWorkItems(mode) {
    const list = document.getElementById("works-list");
    const items = getWorkItems();

    items.sort(function (first, second) {
        if (mode === "title") {
            return first.dataset.title.localeCompare(second.dataset.title, "ru");
        }
        if (mode === "theme") {
            return first.dataset.themeName.localeCompare(second.dataset.themeName, "ru")
                || Number(first.dataset.order) - Number(second.dataset.order);
        }
        return Number(first.dataset.order) - Number(second.dataset.order);
    });

    items.forEach(function (item) {
        list.append(item);
    });
}

function applyWorksFilter() {
    const searchText = document.getElementById("works-search").value.trim().toLowerCase();
    const activeChip = document.querySelector(".chip[data-filter].is-active");
    const theme = activeChip ? activeChip.dataset.filter : "all";
    let visibleCount = 0;

    getWorkItems().forEach(function (item) {
        const matchesText = item.dataset.search.includes(searchText);
        const matchesTheme = theme === "all" || item.dataset.theme === theme;
        const isVisible = matchesText && matchesTheme;
        item.hidden = !isVisible;
        if (isVisible) {
            visibleCount += 1;
        }
    });

    document.getElementById("works-count").textContent = "Найдено работ: " + visibleCount;
    document.getElementById("works-empty").hidden = visibleCount !== 0;
}

function initWorksFilter() {
    const searchField = document.getElementById("works-search");
    if (!searchField) {
        return;
    }

    searchField.addEventListener("input", applyWorksFilter);

    document.querySelectorAll(".chip[data-filter]").forEach(function (chip) {
        chip.addEventListener("click", function () {
            document.querySelectorAll(".chip[data-filter]").forEach(function (other) {
                other.classList.remove("is-active");
                other.setAttribute("aria-pressed", "false");
            });
            chip.classList.add("is-active");
            chip.setAttribute("aria-pressed", "true");
            applyWorksFilter();
        });
    });

    document.getElementById("works-sort").addEventListener("change", function (event) {
        sortWorkItems(event.target.value);
    });

    applyWorksFilter();
}

/* ---------- 5. Раскрытие работ на тематических страницах ---------- */

function openWorkFromHash() {
    if (!location.hash) {
        return;
    }
    const target = document.querySelector(location.hash);
    if (target && target.tagName === "DETAILS") {
        target.open = true;
        target.scrollIntoView();
    }
}

function initWorkAccordions() {
    const works = document.querySelectorAll("details.work");
    if (works.length === 0) {
        return;
    }

    const button = document.getElementById("toggle-all");
    if (button) {
        button.addEventListener("click", function () {
            const shouldOpen = button.dataset.state !== "open";
            works.forEach(function (work) {
                work.open = shouldOpen;
            });
            button.dataset.state = shouldOpen ? "open" : "closed";
            button.textContent = shouldOpen ? "Свернуть все" : "Развернуть все";
        });
    }

    openWorkFromHash();
    window.addEventListener("hashchange", openWorkFromHash);
}

/* ---------- 6. Кнопки копирования кода ---------- */

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (error) {
        return false;
    }
}

function initCopyButtons() {
    document.querySelectorAll(".code-block").forEach(function (block) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "copy-button";
        button.textContent = "Копировать";

        button.addEventListener("click", async function () {
            const isCopied = await copyText(block.querySelector("code").textContent);
            button.textContent = isCopied ? "Скопировано" : "Выделите вручную";
            setTimeout(function () {
                button.textContent = "Копировать";
            }, 1800);
        });

        block.append(button);
    });
}

/* ---------- 7. Демонстрации на странице JavaScript ---------- */

function initTabsDemo() {
    document.querySelectorAll("[data-tabs]").forEach(function (group) {
        const buttons = group.querySelectorAll("[data-tab]");
        const panels = group.querySelectorAll(".tab-panel");

        buttons.forEach(function (button) {
            button.addEventListener("click", function () {
                buttons.forEach(function (other) {
                    other.classList.toggle("is-active", other === button);
                    other.setAttribute("aria-selected", String(other === button));
                });
                panels.forEach(function (panel) {
                    panel.hidden = panel.id !== button.dataset.tab;
                });
            });
        });
    });
}

function initCounterDemo() {
    const output = document.getElementById("counter-output");
    if (!output) {
        return;
    }

    let value = 0;
    document.getElementById("counter-plus").addEventListener("click", function () {
        value += 1;
        output.textContent = value;
    });
    document.getElementById("counter-minus").addEventListener("click", function () {
        value = Math.max(0, value - 1);
        output.textContent = value;
    });
}

/* ---------- 8. Лёгкий параллакс декора на главной ---------- */

function initParallax() {
    const layers = document.querySelectorAll("[data-parallax]");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isWide = window.matchMedia("(min-width: 961px)").matches;

    if (layers.length === 0 || reduceMotion || !isWide) {
        return;
    }

    let isScheduled = false;

    function updateLayers() {
        layers.forEach(function (layer) {
            const shift = window.scrollY * Number(layer.dataset.parallax);
            layer.style.setProperty("--parallax-y", shift + "px");
        });
        isScheduled = false;
    }

    window.addEventListener("scroll", function () {
        if (!isScheduled) {
            isScheduled = true;
            requestAnimationFrame(updateLayers);
        }
    }, { passive: true });
}

initTheme();
initMenu();
initReveal();
initWorksFilter();
initWorkAccordions();
initCopyButtons();
initTabsDemo();
initCounterDemo();
initParallax();
