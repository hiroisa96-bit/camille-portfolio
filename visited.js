// Запоминает, какие залы музея посетил человек.
// Подключается на каждой странице сайта.

var HALL_BY_PAGE = {
    "index.html": 0,
    "works.html": 1,
    "works-safety.html": 1,
    "works-os.html": 1,
    "works-hardware.html": 1,
    "works-infosec.html": 1,
    "atelier.html": 2,
    "html-css.html": 2,
    "javascript.html": 2,
    "ux-ui.html": 2,
    "data.html": 2,
    "figma.html": 3,
    "blender.html": 3,
    "about.html": 4,
    "contacts.html": 5
};

function getVisitedHalls() {
    try {
        return JSON.parse(localStorage.getItem("camille-visited")) || [];
    } catch (error) {
        return [];
    }
}

function markCurrentPageVisited() {
    var pageName = location.pathname.split("/").pop() || "index.html";
    var hallNumber = HALL_BY_PAGE[pageName];

    if (hallNumber === undefined) {
        return;
    }

    var visited = getVisitedHalls();

    if (visited.indexOf(hallNumber) === -1) {
        visited.push(hallNumber);
        localStorage.setItem("camille-visited", JSON.stringify(visited));
    }
}

markCurrentPageVisited();
