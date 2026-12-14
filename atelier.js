// Digital Atelier: CSS Playground и счётчик.

var DEFAULTS = {
    bgColor: "#4a1720", textColor: "#e8d8ba", fontSize: 20, boxWidth: 260,
    padding: 24, radius: 12, borderWidth: 2, shadow: 20, opacity: 100, rotate: 0
};

var PRESETS = {
    museum: { bgColor: "#1b100c", textColor: "#b58a4a", fontSize: 22, boxWidth: 280, padding: 32, radius: 0, borderWidth: 4, shadow: 40, opacity: 100, rotate: 0 },
    light: { bgColor: "#e8d8ba", textColor: "#100b08", fontSize: 18, boxWidth: 240, padding: 20, radius: 8, borderWidth: 1, shadow: 10, opacity: 100, rotate: -3 },
    round: { bgColor: "#80603b", textColor: "#ffffff", fontSize: 24, boxWidth: 200, padding: 50, radius: 80, borderWidth: 0, shadow: 30, opacity: 90, rotate: 0 }
};

var box = document.getElementById("previewBox");
var codeOutput = document.getElementById("cssCode");
var ids = Object.keys(DEFAULTS);

function readValues() {
    var values = {};

    ids.forEach(function (id) {
        values[id] = document.getElementById(id).value;
    });

    return values;
}

function buildCss(v) {
    return ".exhibit {\n" +
        "    background: " + v.bgColor + ";\n" +
        "    color: " + v.textColor + ";\n" +
        "    font-size: " + v.fontSize + "px;\n" +
        "    width: " + v.boxWidth + "px;\n" +
        "    padding: " + v.padding + "px;\n" +
        "    border: " + v.borderWidth + "px solid #b58a4a;\n" +
        "    border-radius: " + v.radius + "px;\n" +
        "    box-shadow: 0 8px " + v.shadow + "px rgba(0, 0, 0, 0.6);\n" +
        "    opacity: " + (v.opacity / 100) + ";\n" +
        "    transform: rotate(" + v.rotate + "deg);\n" +
        "}";
}

function updatePreview() {
    var v = readValues();

    box.style.background = v.bgColor;
    box.style.color = v.textColor;
    box.style.fontSize = v.fontSize + "px";
    box.style.width = v.boxWidth + "px";
    box.style.padding = v.padding + "px";
    box.style.borderWidth = v.borderWidth + "px";
    box.style.borderRadius = v.radius + "px";
    box.style.boxShadow = "0 8px " + v.shadow + "px rgba(0, 0, 0, 0.6)";
    box.style.opacity = v.opacity / 100;
    box.style.transform = "rotate(" + v.rotate + "deg)";

    codeOutput.textContent = buildCss(v);
}

function applyValues(values) {
    ids.forEach(function (id) {
        document.getElementById(id).value = values[id];
    });

    updatePreview();
}

function randomColor() {
    return "#" + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0");
}

function randomize() {
    applyValues({
        bgColor: randomColor(), textColor: randomColor(),
        fontSize: 12 + Math.floor(Math.random() * 28), boxWidth: 120 + Math.floor(Math.random() * 240),
        padding: Math.floor(Math.random() * 60), radius: Math.floor(Math.random() * 80),
        borderWidth: Math.floor(Math.random() * 10), shadow: Math.floor(Math.random() * 60),
        opacity: 40 + Math.floor(Math.random() * 60), rotate: -20 + Math.floor(Math.random() * 40)
    });
}

function copyCss() {
    var status = document.getElementById("copyStatus");

    navigator.clipboard.writeText(codeOutput.textContent).then(function () {
        status.textContent = "Скопировано";
    }, function () {
        status.textContent = "Браузер не разрешил копирование: выделите код вручную";
    });
}

ids.forEach(function (id) {
    document.getElementById(id).addEventListener("input", updatePreview);
});

document.querySelectorAll("[data-preset]").forEach(function (button) {
    button.addEventListener("click", function () {
        applyValues(PRESETS[button.dataset.preset]);
    });
});

document.getElementById("randomize").addEventListener("click", randomize);
document.getElementById("resetCss").addEventListener("click", function () { applyValues(DEFAULTS); });
document.getElementById("copyCss").addEventListener("click", copyCss);

// ---------- Счётчик ----------
var count = 0;
var counterValue = document.getElementById("counterValue");
var counterExplain = document.getElementById("counterExplain");

function showCount() {
    counterValue.textContent = count;

    if (count > 0) {
        counterExplain.textContent = "Число равно " + count + ". Условие if (count > 0) выполнено.";
    } else {
        counterExplain.textContent = "Число равно " + count + ". Условие if (count > 0) не выполняется.";
    }
}

document.getElementById("counterPlus").addEventListener("click", function () { count++; showCount(); });
document.getElementById("counterMinus").addEventListener("click", function () { count--; showCount(); });
document.getElementById("counterReset").addEventListener("click", function () { count = 0; showCount(); });

updatePreview();
