const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

let toastTimeout;
let previousFocus;

const safeRead = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
};

const safeWrite = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

function toast(message) {
  const element = $("#toast");
  element.textContent = message;
  element.classList.add("show");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => element.classList.remove("show"), 2600);
}

$("#menuBtn").addEventListener("click", () => {
  const isOpen = $("#navWrap").classList.toggle("open");
  $("#menuBtn").setAttribute("aria-expanded", String(isOpen));
  $("#menuBtn").setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
});

$$('#mainNav a').forEach((link) => {
  link.addEventListener("click", () => {
    $("#navWrap").classList.remove("open");
    $("#menuBtn").setAttribute("aria-expanded", "false");
    $("#menuBtn").setAttribute("aria-label", "Buka menu");
  });
});

$$(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    $$(".tab").forEach((item) => {
      item.classList.toggle("active", item === tab);
    });

    $("#storyForm").classList.toggle("hidden", tab.dataset.tab !== "story");
    $("#requestForm").classList.toggle(
      "hidden",
      tab.dataset.tab !== "request",
    );
  });
});

$("#storyForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const entry = {
    alias: $("#alias").value.trim() || "Anonim",
    category: $("#category").value,
    text: $("#storyText").value.trim(),
    date: new Date().toISOString(),
  };

  if (!entry.text) {
    toast("Tuliskan ceritamu terlebih dahulu.");
    return;
  }

  const data = safeRead("suaraKitaStories");
  data.unshift(entry);

  if (!safeWrite("suaraKitaStories", data)) {
    toast("Penyimpanan browser tidak tersedia.");
    return;
  }

  $("#storyForm").reset();
  $("#storyStatus").textContent = "Cerita tersimpan di perangkat ini.";
  showModal(
    "Cerita berhasil disimpan",
    "<p>Ceritamu tersimpan di browser perangkat ini dan tidak dikirim ke konselor.</p>",
  );
});

$("#requestForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const entry = {
    name: $("#reqName").value.trim(),
    contact: $("#reqContact").value.trim(),
    type: $("#reqType").value,
    time: $("#reqTime").value,
    note: $("#reqNote").value.trim(),
    date: new Date().toISOString(),
  };

  const data = safeRead("suaraKitaRequests");
  data.unshift(entry);

  if (!safeWrite("suaraKitaRequests", data)) {
    toast("Penyimpanan browser tidak tersedia.");
    return;
  }

  $("#requestForm").reset();
  $("#requestStatus").textContent =
    "Simulasi tersimpan di perangkat ini; belum terkirim.";
  showModal(
    "Simulasi permintaan tersimpan",
    "<p>Data hanya tersimpan di browser perangkat ini. Permintaan ini belum dikirim kepada konselor.</p>",
  );
});

let selectedMood = "";

$$(".mood").forEach((button) => {
  button.addEventListener("click", () => {
    selectedMood = button.dataset.mood;

    $$(".mood").forEach((item) => {
      item.classList.toggle("selected", item === button);
    });

    $("#moodStatus").textContent = `Suasana hati dipilih: ${selectedMood}.`;
  });
});

function renderMoods() {
  const list = safeRead("suaraKitaMoods");
  const host = $("#moodHistory");

  if (!list.length) {
    host.innerHTML =
      '<span class="hint">Belum ada catatan. Kamu bisa mulai kapan saja.</span>';
    return;
  }

  host.innerHTML = list
    .slice(0, 4)
    .map(
      (item) => `
        <div class="history-item">
          <span>
            <strong>${escapeHtml(item.mood)}</strong>
            ${item.note ? ` · ${escapeHtml(item.note)}` : ""}
          </span>
          <small>
            ${new Date(item.date).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
            })}
          </small>
        </div>
      `,
    )
    .join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

$("#saveMood").addEventListener("click", () => {
  if (!selectedMood) {
    toast("Pilih suasana hati terlebih dahulu.");
    return;
  }

  const list = safeRead("suaraKitaMoods");
  list.unshift({
    mood: selectedMood,
    note: $("#moodNote").value.trim(),
    date: new Date().toISOString(),
  });

  if (!safeWrite("suaraKitaMoods", list)) {
    toast("Penyimpanan browser tidak tersedia.");
    return;
  }

  selectedMood = "";
  $$(".mood").forEach((button) => button.classList.remove("selected"));
  $("#moodNote").value = "";
  $("#moodStatus").textContent = "Tersimpan di perangkat.";
  renderMoods();
  showModal(
    "Catatan perasaan tersimpan",
    "<p>Catatan suasana hatimu tersimpan di browser perangkat ini. Catatan ini bukan alat diagnosis.</p>",
  );
});

renderMoods();

const articles = {
  emotion: {
    title: "Mengenali emosi tanpa menghakimi diri",
    body: `
      <p>
        Emosi seperti sedih, marah, takut, atau senang merupakan bagian wajar
        dari pengalaman manusia. Tidak perlu buru-buru menilai perasaan sebagai
        baik atau buruk.
      </p>
      <ol>
        <li>
          <strong>Berhenti sejenak.</strong> Ambil napas perlahan dan beri ruang
          untuk merasakan.
        </li>
        <li>
          <strong>Beri nama.</strong> Coba katakan, “Saat ini aku merasa
          cemas/sedih/marah.”
        </li>
        <li>
          <strong>Perhatikan pemicunya.</strong> Apa yang terjadi sebelum
          perasaan itu muncul?
        </li>
        <li>
          <strong>Kenali kebutuhan.</strong> Apakah kamu butuh istirahat,
          kejelasan, dukungan, atau batasan?
        </li>
        <li>
          <strong>Pilih respons aman.</strong> Kamu bisa menulis, berbicara
          dengan orang tepercaya, atau mencari bantuan profesional.
        </li>
      </ol>
    `,
  },
  boundary: {
    title: "Belajar menyampaikan batasan",
    body: `
      <p>
        Batasan pribadi membantu kita menjelaskan hal yang terasa nyaman dan
        tidak nyaman. Batasan bukan cara mengendalikan orang lain, melainkan
        cara menyampaikan kebutuhan diri.
      </p>
      <ul>
        <li>
          Gunakan kalimat yang jelas dan tenang: “Aku belum bisa membantu
          sekarang.”
        </li>
        <li>Jelaskan kebutuhan tanpa harus memberi alasan panjang.</li>
        <li>Dengarkan batasan orang lain juga.</li>
        <li>
          Jika merasa terancam, utamakan keselamatan dan cari dukungan.
        </li>
      </ul>
    `,
  },
  steps: {
    title: "Mulai dari satu langkah kecil",
    body: `
      <p>
        Ketika menghadapi banyak hal sekaligus, pilih satu tindakan kecil yang
        realistis. Misalnya, belajar selama 15 menit, mengirim pesan kepada
        teman tepercaya, atau membuat janji untuk berkonsultasi.
      </p>
      <p>
        Tentukan kapan akan melakukannya, lalu beri apresiasi pada diri sendiri
        setelah mencoba. Kemajuan tidak harus selalu cepat atau sempurna.
      </p>
    `,
  },
};

$$("[data-article]").forEach((button) => {
  button.addEventListener("click", () => {
    const article = articles[button.dataset.article];
    showModal(article.title, article.body);
  });
});

$$(".feature-link").forEach((button) => {
  button.addEventListener("click", () => {
    const feature = button.closest(".feature");
    const title = feature.querySelector("h3").textContent;
    const description = feature.querySelector("p").textContent;

    showModal(title, `<p>${escapeHtml(description)}</p>`, {
      href: button.dataset.target,
      tabTarget: button.dataset.tabTarget,
    });
  });
});

function showModal(title, content, action = null) {
  const backdrop = $("#modalBackdrop");
  const actionLink = $("#modalAction");

  previousFocus = document.activeElement;
  $("#modalTitle").textContent = title;
  $("#modalContent").innerHTML = content;
  actionLink.classList.toggle("hidden", !action);

  if (action) {
    actionLink.href = action.href;
    actionLink.dataset.tabTarget = action.tabTarget || "";
  } else {
    actionLink.href = "#";
    delete actionLink.dataset.tabTarget;
  }

  backdrop.classList.remove("hidden");
  backdrop.setAttribute("aria-hidden", "false");
  $("#modalClose").focus();
}

function closeModal() {
  const backdrop = $("#modalBackdrop");

  if (backdrop.classList.contains("hidden")) {
    return;
  }

  backdrop.classList.add("hidden");
  backdrop.setAttribute("aria-hidden", "true");
  previousFocus?.focus();
}

$("#modalClose").addEventListener("click", closeModal);

$("#modalAction").addEventListener("click", () => {
  const tabTarget = $("#modalAction").dataset.tabTarget;

  if (tabTarget) {
    $(`.tab[data-tab="${tabTarget}"]`).click();
  }

  closeModal();
});

$("#modalBackdrop").addEventListener("click", (event) => {
  if (event.target === $("#modalBackdrop")) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    !$("#modalBackdrop").classList.contains("hidden")
  ) {
    closeModal();
  }
});
