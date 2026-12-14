/* page-init.js — подключается в <head> внутренних страниц.
   Ставит на тег <html> класс "js" до отрисовки страницы.
   По этому классу CSS понимает, что JavaScript работает, и включает
   плавное появление блоков (.reveal). Без JavaScript текст остаётся видимым. */

document.documentElement.classList.add("js");
