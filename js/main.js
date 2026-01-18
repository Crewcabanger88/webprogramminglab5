// js/main.js
document.addEventListener("DOMContentLoaded", () => {
  /* =========================
     Helpers (cookies)
  ========================== */
  function setCookie(name, value, days = 7) {
    const d = new Date();
    d.setTime(d.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; expires=${d.toUTCString()}; path=/`;
  }

  function getCookieValue(name) {
    const target = encodeURIComponent(name) + "=";
    const parts = document.cookie.split(";").map(p => p.trim());
    for (const p of parts) {
      if (p.startsWith(target)) return decodeURIComponent(p.slice(target.length));
    }
    return null;
  }

  function deleteCookie(name) {
    document.cookie = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }

  /* =========================
     1) Swap X and Y
  ========================== */
  const x = document.getElementById("block-x");
  const y = document.getElementById("block-y");
  if (x && y) {
    const tmp = x.innerHTML;
    x.innerHTML = y.innerHTML;
    y.innerHTML = tmp;
  }

  /* =========================
     2) Rectangle area -> end of block 4
  ========================== */
  const block4 = document.getElementById("block-4");
  if (block4) {
    const a = 12; // значения из переменных в скрипте
    const b = 6;

    function rectArea(w, h) {
      return w * h;
    }

    const area = rectArea(a, b);
    const out = document.createElement("p");
    out.innerHTML = `<strong>Площа прямокутника:</strong> ${area} (a=${a}, b=${b})`;
    block4.appendChild(out);
  }

  /* =========================
     3) Min/Max (10 numbers) + cookies сценарии a/b/c
  ========================== */
  const cookieName = "lab5_minmax";
  const minmaxArea = document.getElementById("minmax-area");
  const form = document.getElementById("minmax-form");

  const saved = getCookieValue(cookieName);

  if (saved) {
    // 3a) при обновлении: показываем из cookies и НЕ показываем форму
    if (minmaxArea) minmaxArea.style.display = "none";

    const keep = confirm(
      `З cookies знайдено дані:\n${saved}\n\nЗалишити ці дані?`
    );

    if (keep) {
      // 3b) подтвердили -> окно о наличии cookies и просьба перезагрузить
      alert("Cookies присутні. Перезавантажте сторінку, якщо потрібно продовжити роботу з ними.");
    } else {
      // 3c) отказ -> удалить cookies и reload к исходному состоянию с формой
      deleteCookie(cookieName);
      location.reload();
    }
  } else {
    // cookies нет -> форма видна и работает
    if (minmaxArea) minmaxArea.style.display = "";

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();

        const inputs = [...form.querySelectorAll('input[name="n"]')];
        const values = inputs.map(i => Number(i.value));

        if (values.length !== 10 || values.some(v => Number.isNaN(v))) {
          alert("Будь ласка, введіть 10 коректних чисел.");
          return;
        }

        let min = values[0];
        let max = values[0];
        for (const v of values) {
          if (v < min) min = v;
          if (v > max) max = v;
        }

        const msg = `min:${min}, max:${max}`;
        alert(`Min: ${min}, Max: ${max}`);

        // сохраняем в cookies
        setCookie(cookieName, msg, 7);
      });
    }
  }

  /* =========================
     4) Bold on focus + localStorage
  ========================== */
  const checkbox = document.getElementById("bold-toggle");
  const block5 = document.getElementById("block-5");
  const boldKey = "lab5_block5_bold";

  function applyBold(isBold) {
    if (!block5) return;
    block5.style.fontWeight = isBold ? "700" : "400";
  }

  if (checkbox && block5) {
    const stored = localStorage.getItem(boldKey);
    if (stored !== null) {
      const isBold = stored === "1";
      checkbox.checked = isBold;
      applyBold(isBold);
    }

    // Требование: при focus
    checkbox.addEventListener("focus", () => {
      applyBold(checkbox.checked);
      localStorage.setItem(boldKey, checkbox.checked ? "1" : "0");
    });

    // И чтобы работало нормально при клике
    checkbox.addEventListener("change", () => {
      applyBold(checkbox.checked);
      localStorage.setItem(boldKey, checkbox.checked ? "1" : "0");
    });
  }

  /* =========================
     5) One-column table + localStorage (UI появляется при hover/тапе по картинке)
  ========================== */
  const block6 = document.getElementById("block-6");
  const trigger = document.getElementById("table-trigger");
  const ui = document.getElementById("table-ui");
  const tableKey = "lab5_table";

  function renderSavedTableIntoFooter(html) {
    if (!block6) return;
    // заменяем содержимое блока 6 таблицей (по ТЗ: таблица замещает начальное содержимое блока)
    block6.innerHTML = html;
  }

  const savedTableHTML = localStorage.getItem(tableKey);
  if (savedTableHTML) {
    renderSavedTableIntoFooter(savedTableHTML);
    return; // всё, интерфейс добавления уже не нужен
  }

  if (block6 && trigger && ui) {
    ui.hidden = true;

    let rows = [];

    ui.innerHTML = `
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:10px;">
        <input id="rowText" type="text" placeholder="Рядок" style="flex:1; min-width:160px;">
        <button id="addRow" type="button">Додати</button>
        <button id="saveTable" type="button">Зберегти</button>
      </div>
      <div style="margin-top:10px;">
        <ul id="preview" style="margin:0; padding-left:18px;"></ul>
      </div>
    `;

    const rowText = document.getElementById("rowText");
    const addRowBtn = document.getElementById("addRow");
    const saveBtn = document.getElementById("saveTable");
    const preview = document.getElementById("preview");

    function refreshPreview() {
      preview.innerHTML = "";
      rows.forEach(r => {
        const li = document.createElement("li");
        li.textContent = r;
        preview.appendChild(li);
      });
    }

    addRowBtn.addEventListener("click", () => {
      const t = (rowText.value || "").trim();
      if (!t) return;
      rows.push(t);
      rowText.value = "";
      refreshPreview();
      rowText.focus();
    });

    saveBtn.addEventListener("click", () => {
      if (rows.length === 0) {
        alert("Додайте хоча б один рядок.");
        return;
      }

      let table = "<table border='1' style='width:100%; border-collapse:collapse;'>";
      for (const r of rows) {
        table += `<tr><td style="padding:6px;">${r}</td></tr>`;
      }
      table += "</table>";

      localStorage.setItem(tableKey, table);
      renderSavedTableIntoFooter(table);
    });

    // a) hover (desktop)
    trigger.addEventListener("mouseenter", () => (ui.hidden = false));
    block6.addEventListener("mouseleave", () => (ui.hidden = true));

    // mobile fallback: tap/click
    trigger.addEventListener("click", () => (ui.hidden = !ui.hidden));
  }
});
