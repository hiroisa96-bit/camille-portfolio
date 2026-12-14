/* theme-init.js — подключается в <head>, чтобы тема применилась
   до отрисовки страницы и не было мерцания. */

(function applySavedTheme() {
    let theme = "light";

    try {
        const saved = localStorage.getItem("camille-theme");
        if (saved === "light" || saved === "dark") {
            theme = saved;
        } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
            theme = "dark";
        }
    } catch (error) {
        theme = "light";
    }

    document.documentElement.setAttribute("data-theme", theme);
})();
