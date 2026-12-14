/* ============================================================
   gallery.js — увеличение изображений.
   По клику на картинку с классом zoomable (или на фото в месте
   под скриншот) открывается окно. Можно листать стрелками на
   экране или клавишами, закрыть — крестиком, Esc или кликом по фону.
   ============================================================ */

let galleryImages = [];
let galleryIndex = 0;
let lastFocusedElement = null;

function createLightbox() {
    const box = document.createElement("div");
    box.className = "lightbox";
    box.id = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Просмотр изображения");

    const figure = document.createElement("figure");
    figure.className = "lightbox-figure";
    const image = document.createElement("img");
    image.className = "lightbox-image";
    image.id = "lightbox-image";
    image.alt = "";
    const caption = document.createElement("figcaption");
    caption.className = "lightbox-caption";
    caption.id = "lightbox-caption";
    figure.append(image, caption);

    const close = document.createElement("button");
    close.type = "button";
    close.className = "lightbox-button lightbox-close";
    close.id = "lightbox-close";
    close.setAttribute("aria-label", "Закрыть");
    close.textContent = "✕";

    const previous = document.createElement("button");
    previous.type = "button";
    previous.className = "lightbox-button lightbox-prev";
    previous.id = "lightbox-prev";
    previous.setAttribute("aria-label", "Предыдущее изображение");
    previous.textContent = "←";

    const next = document.createElement("button");
    next.type = "button";
    next.className = "lightbox-button lightbox-next";
    next.id = "lightbox-next";
    next.setAttribute("aria-label", "Следующее изображение");
    next.textContent = "→";

    box.append(figure, close, previous, next);
    document.body.append(box);

    close.addEventListener("click", closeLightbox);
    previous.addEventListener("click", function () { showImage(galleryIndex - 1); });
    next.addEventListener("click", function () { showImage(galleryIndex + 1); });
    box.addEventListener("click", function (event) {
        if (event.target === box) {
            closeLightbox();
        }
    });
}

function collectGalleryImages() {
    galleryImages = Array.from(document.querySelectorAll("img.zoomable"));
}

function showImage(index) {
    if (galleryImages.length === 0) {
        return;
    }
    galleryIndex = (index + galleryImages.length) % galleryImages.length;
    const source = galleryImages[galleryIndex];
    const figure = source.closest("figure");
    const caption = figure ? figure.querySelector("figcaption") : null;

    document.getElementById("lightbox-image").src = source.currentSrc || source.src;
    document.getElementById("lightbox-image").alt = source.alt;
    document.getElementById("lightbox-caption").textContent = caption ? caption.textContent : source.alt;

    const hasSeveral = galleryImages.length > 1;
    document.getElementById("lightbox-prev").hidden = !hasSeveral;
    document.getElementById("lightbox-next").hidden = !hasSeveral;
}

function openLightbox(image) {
    collectGalleryImages();
    lastFocusedElement = document.activeElement;
    document.getElementById("lightbox").classList.add("is-open");
    document.body.style.overflow = "hidden";
    showImage(galleryImages.indexOf(image));
    document.getElementById("lightbox-close").focus();
}

function closeLightbox() {
    document.getElementById("lightbox").classList.remove("is-open");
    document.body.style.overflow = "";
    if (lastFocusedElement) {
        lastFocusedElement.focus();
    }
}

function handleGalleryKeys(event) {
    const box = document.getElementById("lightbox");
    if (!box.classList.contains("is-open")) {
        return;
    }
    if (event.key === "Escape") {
        closeLightbox();
    } else if (event.key === "ArrowLeft") {
        showImage(galleryIndex - 1);
    } else if (event.key === "ArrowRight") {
        showImage(galleryIndex + 1);
    }
}

function initGallery() {
    createLightbox();

    /* Клик по любой увеличиваемой картинке (в том числе добавленной позже) */
    document.addEventListener("click", function (event) {
        const image = event.target.closest("img.zoomable");
        if (image) {
            openLightbox(image);
        }
    });

    /* Открытие с клавиатуры: Enter или пробел на картинке */
    document.addEventListener("keydown", function (event) {
        const image = event.target.closest ? event.target.closest("img.zoomable") : null;
        if (image && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            openLightbox(image);
        }
    });

    document.addEventListener("keydown", handleGalleryKeys);
}

initGallery();
