// Главная страница CAMILLE: вступление, меню, карта музея.

var HALLS = [
    { number: "00", name: "The Entrance", note: "Добро пожаловать в музей", link: "index.html", x: 140, y: 85 },
    { number: "01", name: "Academic Gallery", note: "Учебные работы", link: "works.html", x: 20, y: 10 },
    { number: "02", name: "Digital Atelier", note: "HTML, CSS и JavaScript", link: "atelier.html", x: 260, y: 10 },
    { number: "03", name: "Project Gallery", note: "Figma и Blender", link: "figma.html", x: 20, y: 160 },
    { number: "04", name: "Author's Chamber", note: "Об авторе", link: "about.html", x: 260, y: 160 },
    { number: "05", name: "Guestbook", note: "Оставить сообщение", link: "contacts.html", x: 140, y: 190 }
];

var intro = document.getElementById("intro");
var menu = document.getElementById("menu");
var hallList = document.getElementById("hallList");
var mapRooms = document.getElementById("mapRooms");

// ---------- Вступление ----------
function finishIntro() {
    intro.classList.add("finished");
    localStorage.setItem("camille-intro-seen", "yes");
}

function startIntro() {
    if (localStorage.getItem("camille-intro-seen") === "yes") {
        finishIntro();
        return;
    }

    document.getElementById("introSkip").addEventListener("click", finishIntro);
    setTimeout(finishIntro, 7500);
}

// ---------- Состояние зала ----------
function getHallState(index) {
    if (index === 0) {
        return "current";
    }

    return getVisitedHalls().indexOf(index) === -1 ? "new" : "visited";
}

// ---------- Меню и карта ----------
function highlightHall(index, isOn) {
    document.getElementById("hall-link-" + index).classList.toggle("active", isOn);
    document.getElementById("hall-room-" + index).classList.toggle("active", isOn);
}

function buildHallLink(hall, index) {
    var item = document.createElement("li");
    var link = document.createElement("a");

    link.href = hall.link;
    link.id = "hall-link-" + index;
    link.innerHTML =
        '<span class="hall-number">' + hall.number + '</span>' +
        '<span class="hall-name">' + hall.name + '</span>' +
        '<span class="hall-note">' + hall.note + '</span>';

    link.addEventListener("mouseenter", function () { highlightHall(index, true); });
    link.addEventListener("mouseleave", function () { highlightHall(index, false); });
    link.addEventListener("focus", function () { highlightHall(index, true); });
    link.addEventListener("blur", function () { highlightHall(index, false); });

    item.appendChild(link);
    hallList.appendChild(item);
}

function buildMapRoom(hall, index) {
    var svgNamespace = "http://www.w3.org/2000/svg";
    var room = document.createElementNS(svgNamespace, "rect");
    var label = document.createElementNS(svgNamespace, "text");
    var state = getHallState(index);

    room.setAttribute("x", hall.x);
    room.setAttribute("y", hall.y);
    room.setAttribute("width", 80);
    room.setAttribute("height", 50);
    room.setAttribute("id", "hall-room-" + index);
    room.setAttribute("class", "map-room " + (state === "new" ? "" : state));
    room.addEventListener("mouseenter", function () { highlightHall(index, true); });
    room.addEventListener("mouseleave", function () { highlightHall(index, false); });
    room.addEventListener("click", function () { location.href = hall.link; });

    label.setAttribute("x", hall.x + 40);
    label.setAttribute("y", hall.y + 30);
    label.setAttribute("class", "map-label");
    label.textContent = hall.number;

    mapRooms.appendChild(room);
    mapRooms.appendChild(label);
}

function buildMenu() {
    hallList.innerHTML = "";
    mapRooms.innerHTML = "";

    HALLS.forEach(function (hall, index) {
        buildHallLink(hall, index);
        buildMapRoom(hall, index);
    });
}

function updateProgress() {
    var count = getVisitedHalls().length;
    document.getElementById("progress").textContent = "Залов посещено: " + count + " / 6";
}

function openMenu() {
    buildMenu();
    menu.hidden = false;
    document.getElementById("menuOpen").setAttribute("aria-expanded", "true");
    document.getElementById("menuClose").focus();
}

function closeMenu() {
    menu.hidden = true;
    document.getElementById("menuOpen").setAttribute("aria-expanded", "false");
    document.getElementById("menuOpen").focus();
}

function resetProgress() {
    if (confirm("Сбросить прогресс посещения залов?")) {
        localStorage.removeItem("camille-visited");
        localStorage.removeItem("camille-intro-seen");
        location.reload();
    }
}

document.getElementById("menuOpen").addEventListener("click", openMenu);
document.getElementById("menuClose").addEventListener("click", closeMenu);
document.getElementById("resetProgress").addEventListener("click", resetProgress);
document.getElementById("favoritesLink").addEventListener("click", function (event) {
    event.preventDefault();
    openMenu();
});
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !menu.hidden) {
        closeMenu();
    }
});

startIntro();
updateProgress();
