/* ============================================================
   photo-slots.js — места под ваши фотографии и скриншоты.

   КАК ДОБАВИТЬ ФОТО:
   1. Положите файл в папку assets/images/works/ (для портрета —
      в assets/images/profile/). Имя файла должно совпадать с
      полем name ниже. Подходят форматы PNG, JPG, JPEG.
   2. В строке нужного места впишите расширение в поле ext:
      "png", "jpg" или "jpeg".
   3. Сохраните файл и обновите страницу. Рамка «Добавить
      скриншот» заменится вашим изображением, которое можно
      увеличить кликом. Пропорции фото сохраняются.
   Пока ext пустой, показывается аккуратная заглушка.
   Если рядом лежит такой же файл формата WebP (тот же имя, расширение .webp),
   поставьте webp: true: браузер возьмёт лёгкий файл, а PNG/JPG останется запасным.
   Один и тот же слот (например, portrait) может стоять в нескольких местах страницы.
   ============================================================ */

const PHOTO_SLOTS = [
    { id: "profile",  folder: "assets/images/profile/", name: "camille-portrait",          ext: "jpg", webp: true, width: 941, height: 1671, alt: "Портрет Камиля Ахметова на бордовом фоне" },
    { id: "slot-01",  folder: "assets/images/works/",   name: "slot-01-workplace-check",   ext: "", alt: "Рабочее место при проверке по чек-листу" },
    { id: "slot-02",  folder: "assets/images/works/",   name: "slot-02-file-cleanup",      ext: "", alt: "Очистка временных файлов" },
    { id: "slot-03",  folder: "assets/images/works/",   name: "slot-03-drive-diagnostics", ext: "", alt: "Диагностика накопителя" },
    { id: "slot-04",  folder: "assets/images/works/",   name: "slot-04-bootable-usb",      ext: "", alt: "Создание загрузочной флешки" },
    { id: "slot-05",  folder: "assets/images/works/",   name: "slot-05-os-install",        ext: "", alt: "Этап установки Windows" },
    { id: "slot-06",  folder: "assets/images/works/",   name: "slot-06-antivirus-scan",    ext: "", alt: "Проверка антивирусом" },
    { id: "slot-07",  folder: "assets/images/works/",   name: "slot-07-restore-point",     ext: "", alt: "Точка восстановления системы" },
    { id: "slot-08",  folder: "assets/images/works/",   name: "slot-08-system-info",       ext: "", alt: "Сведения о системе msinfo32" },
    { id: "slot-09",  folder: "assets/images/works/",   name: "slot-09-keyboard-test",     ext: "", alt: "Результат теста клавиатуры" },
    { id: "slot-10",  folder: "assets/images/works/",   name: "slot-10-vm-result",         ext: "", alt: "Рабочий стол Ubuntu в виртуальной машине" }
];

function fillPhotoSlot(slot) {
    if (slot.ext === "") {
        return;
    }

    const places = document.querySelectorAll('[data-photo-slot="' + slot.id + '"]');

    places.forEach(function (place) {
        const picture = document.createElement("picture");

        if (slot.webp) {
            const source = document.createElement("source");
            source.srcset = slot.folder + slot.name + ".webp";
            source.type = "image/webp";
            picture.append(source);
        }

        const image = document.createElement("img");
        image.src = slot.folder + slot.name + "." + slot.ext;
        image.alt = slot.alt;
        image.className = "zoomable";
        image.tabIndex = 0;
        if (slot.width && slot.height) {
            image.width = slot.width;
            image.height = slot.height;
        }
        picture.append(image);

        /* Если файл не найден, остаётся заглушка */
        image.addEventListener("load", function () {
            const placeholder = place.querySelector(".shot-slot-placeholder, .portrait-placeholder");
            if (placeholder) {
                placeholder.replaceWith(picture);
            }
        });
    });
}

PHOTO_SLOTS.forEach(fillPhotoSlot);
