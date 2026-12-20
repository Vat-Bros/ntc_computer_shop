/* =====================================================
   ផ្នែកទី ១: T = អត្ថបទពីរភាសា (km = ខ្មែរ, en = English)
   - HTML ណាដែលមាន data-i="h1" នឹងយកអត្ថបទពី T[lang].h1
   - n1..n8 = ឈ្មោះ Category, d1..d8 = ពិពណ៌នា Category
   ===================================================== */
import { T, D, P, G } from "../data/storefront-data.js";

/* =====================================================
   ផ្នែកទី ៣: ភាសា និងបង្ហាញ PC Build
   ===================================================== */
// lang = ភាសាបច្ចុប្បន្ន, cur = PC build ដែលកំពុងបង្ហាញ
var lang = "km",
  cur = "office";

// អានភាសាដែលបានរក្សាទុកពីលើកមុន (localStorage)
try {
  var s = localStorage.getItem("lang");
  if (s === "en" || s === "km") lang = s;
} catch (e) { }

var parts = document.getElementById("parts"),
  total = document.getElementById("total");

// បង្ហាញ PC Build (k = "office" | "gaming" | "editing")
function show(k) {
  cur = k;
  var d = D[k];

  // ដាក់រូប PC តាមឈ្មោះ assets/pc-office.jpg ជាដើម
  var photo = document.getElementById("pcphoto");
  photo.src = "assets/pc-" + k + ".jpg";
  photo.alt =
    k === "office"
      ? "Office desktop PC"
      : k === "gaming"
        ? "Gaming desktop PC"
        : "Editing workstation";

  // បង្កើតបញ្ជី specs (Case, CPU, RAM ...) លើកលែង "t" (តម្លៃ)
  parts.innerHTML = Object.keys(d)
    .filter(function (x) {
      return x !== "t";
    })
    .map(function (x) {
      // បើតម្លៃជា "@" ប្រើអត្ថបទ igpu វិញ
      var v = d[x] === "@" ? T[lang].igpu : d[x];
      return "<div><dt>" + x + "</dt><dd>" + v + "</dd></div>";
    })
    .join("");

  // បង្ហាញតម្លៃសរុប
  document.getElementById("tot").textContent = "$" + d.t;

  // ប្តូរ tab ដែលកំពុងជ្រើស
  document.querySelectorAll(".tabs button").forEach(function (b) {
    b.setAttribute("aria-selected", b.dataset.k === k);
  });
}

// apply() = ដាក់អត្ថបទតាមភាសាលើទំព័រទាំងមូល (ហៅពេលបើកទំព័រ និងពេលប្តូរភាសា)
function apply() {
  var t = T[lang];
  document.documentElement.lang = lang === "km" ? "km" : "en";
  document.title = t.title;

  // ជំនួសអត្ថបទគ្រប់ធាតុដែលមាន data-i
  document.querySelectorAll("[data-i]").forEach(function (e) {
    e.textContent = t[e.dataset.i];
  });

  document.getElementById("lang").textContent = t.btn;
  document.getElementById("q").placeholder = t.ph;

  filt(); // ធ្វើបច្ចុប្បន្នភាពការស្វែងរក
  if (openIdx >= 0) render(); // បើ popup កំពុងបើក គូរឡើងវិញ
  renderAll(); // គូរទំព័រ "ផលិតផលទាំងអស់"
  if (catIdx >= 0) renderCat(); // បើកំពុងមើល Category គូរឡើងវិញ
  show(cur); // គូរ PC Build ឡើងវិញ
}

// ចុច tab (Office / Gaming / Editing) ដើម្បីប្តូរ PC
document.querySelectorAll(".tabs button").forEach(function (b) {
  b.addEventListener("click", function () {
    show(b.dataset.k);
  });
});

// ចុចប៊ូតុងភាសា: ប្តូរ km <-> en រួចរក្សាទុក
document.getElementById("lang").addEventListener("click", function () {
  lang = lang === "km" ? "en" : "km";
  try {
    localStorage.setItem("lang", lang);
  } catch (e) { }
  apply();
});

/* =====================================================
   ផ្នែកទី ៤: ស្វែងរក Category (filt)
   - រកក្នុងឈ្មោះ + ពិពណ៌នា ទាំងខ្មែរ និង English
   ===================================================== */
function filt() {
  var q = document.getElementById("q").value.trim().toLowerCase(),
    n = 0; // n = ចំនួនលទ្ធផលដែលរកឃើញ
  document.querySelectorAll(".grid .item").forEach(function (e, i) {
    var j = i + 1,
      // ប្រមូលអត្ថបទទាំងអស់ដែលអាចស្វែងរកបាន
      hay = [T.km["n" + j], T.km["d" + j], T.en["n" + j], T.en["d" + j]]
        .join(" ")
        .toLowerCase();
    var ok = !q || hay.indexOf(q) > -1; // ត្រូវគ្នា ឬមិនទាន់វាយអ្វី
    e.hidden = !ok; // លាក់ធាតុដែលមិនត្រូវគ្នា
    if (ok) n++;
  });
  // បើគ្មានលទ្ធផល បង្ហាញសារ "រកមិនឃើញ"
  var r = document.getElementById("nores");
  r.textContent = T[lang].nores;
  r.hidden = n > 0;
}
document.getElementById("q").addEventListener("input", filt);

/* =====================================================
   ផ្នែកទី ៧: Popup (modal) របស់ Category
   - openIdx = Category ដែលកំពុងបើក (-1 = បិទ)
   ===================================================== */
var openIdx = -1,
  ov = document.getElementById("ov"), // ផ្ទៃខាងក្រោយ popup
  box = document.getElementById("box"); // ប្រអប់ popup

// គូរខ្លឹមសារក្នុង popup
function render() {
  var t = T[lang],
    c = P[openIdx], // ផលិតផលក្នុង Category នេះ
    it = document.querySelectorAll(".grid .item")[openIdx];
  box.innerHTML =
    '<button class="x" id="cx" type="button" aria-label="' +
    t.close +
    '">×</button><div class="pic">' +
    it.querySelector(".pic").innerHTML + // ចម្លងរូបពីកាត Category
    "</div><h3>" +
    t["n" + (openIdx + 1)] + // ឈ្មោះ Category
    "</h3>" +
    // បញ្ជីផលិតផល: ឈ្មោះ + ពិពណ៌នា + តម្លៃ
    c
      .map(function (p) {
        return (
          '<div class="prow"><div><b>' +
          p[0] +
          "</b><span>" +
          (lang === "km" ? p[1] : p[2]) +
          "</span></div><strong>$" +
          p[3] +
          "</strong></div>"
        );
      })
      .join("") +
    '<a class="btn" href="https://t.me/yourshop" target="_blank" rel="noopener">' +
    t.ask +
    "</a>";
  document.getElementById("cx").addEventListener("click", closeM);
}

// ពេលចុចកាត Category: ប្តូរ hash ទៅ #cat-1..#cat-8 (view() នឹងបង្ហាញទំព័រ)
function openM(i) {
  location.hash = "cat-" + (i + 1);
}

// បិទ popup
function closeM() {
  openIdx = -1;
  ov.hidden = true;
}

// ចុចខាងក្រៅប្រអប់ = បិទ
ov.addEventListener("click", function (e) {
  if (e.target === ov) closeM();
});
// ចុចគ្រាប់ចុច Esc = បិទ
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && openIdx >= 0) closeM();
});

// កំណត់កាត Category នីមួយៗឱ្យចុចបាន
document.querySelectorAll(".grid .item").forEach(function (e, i) {
  // បន្ថែមអក្សរ "ចុចមើលផលិតផលបន្ថែម →"
  var h = document.createElement("span");
  h.className = "more";
  h.setAttribute("data-i", "more");
  e.querySelector(".info").appendChild(h);

  // ធ្វើឱ្យប្រើក្តារចុចបាន (Tab, Enter, Space)
  e.tabIndex = 0;
  e.setAttribute("role", "button");
  e.addEventListener("click", function () {
    openM(i);
  });
  e.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      openM(i);
    }
  });
});

/* =====================================================
   ផ្នែកទី ៨: ទំព័រ "ផលិតផលទាំងអស់" (#all)
   ===================================================== */
function renderAll() {
  var t = T[lang];
  document.getElementById("alllist").innerHTML = P.map(function (c, i) {
    // យករូបពីកាត Category
    var image = document.querySelectorAll(".grid .item")[i].querySelector(
      ".pic",
    ).innerHTML;
    return (
      '<div class="allc"><div class="allc-head"><div class="pic">' +
      image +
      '</div><div class="allc-title"><h3><a href="#cat-' +
      (i + 1) +
      '">' +
      t["n" + (i + 1)] +
      " →</a></h3><p>" +
      t["d" + (i + 1)] +
      "</p></div></div>" +
      // បញ្ជីផលិតផលក្នុង Category
      c
        .map(function (p) {
          return (
            '<div class="prow"><div><b>' +
            p[0] +
            "</b><span>" +
            (lang === "km" ? p[1] : p[2]) +
            "</span></div><strong>$" +
            p[3] +
            "</strong></div>"
          );
        })
        .join("") +
      "</div>"
    );
  }).join("");
}

/* =====================================================
   ផ្នែកទី ៩: S = Specs ខ្លី (៣ ចំណុចក្នុងកាតផលិតផល)
   - រចនាដូច P: S[category][product] = [ចំណុច ១, ២, ៣]
   - ឥឡូវមានតែ English
   ===================================================== */
var catIdx = -1; // Category ដែលកំពុងមើល (-1 = មិនមែនទំព័រ Category)
var S = [
  // Keyboard
  [
    ["Compact layout", "Dedicated function keys", "Wrist rest included"],
    ["2.4G wireless", "Keyboard + mouse set", "Long battery life"],
    ["Blue-switch mechanical", "RGB backlight", "Anti-ghosting keys"],
  ],
  // Mouse
  [
    ["Wired USB", "1000 DPI", "Comfortable for both hands"],
    ["2.4G wireless", "1000 DPI", "Single AA battery"],
    ["7200 DPI", "6 buttons", "Adjustable RGB"],
  ],
  // Monitor
  [
    ["22 inch", "1920x1080", "75Hz, HDMI + VGA"],
    ["24 inch", "1920x1080", "144Hz, HDMI + DisplayPort"],
    ["27 inch", "2560x1440", "165Hz, 1ms response"],
  ],
  // Headset
  [
    ["USB plug", "Adjustable mic", "Padded ear cups"],
    ["7.1 virtual surround", "RGB lights", "Detachable mic"],
    ["USB", "Noise-reducing mic", "In-line volume control"],
  ],
  // RAM / SSD
  [
    ["8GB", "DDR4 3200MHz", "Desktop DIMM"],
    ["512GB", "PCIe NVMe M.2", "Fast boot and loading"],
    ["1TB", "SATA 2.5 inch", "Large storage"],
  ],
  // Cables
  [
    ["1.8 metre", "HDMI 2.0", "4K 60Hz"],
    ["4 ports", "USB 3.0", "Compact size"],
    ["5 metre", "Cat6", "Gigabit speed"],
  ],
  // UPS
  [
    ["650VA", "3 outlets", "Auto voltage regulation"],
    ["1000VA", "4 outlets", "LCD display"],
    ["1500VA", "6 outlets", "Longer backup time"],
  ],
  // Repair
  [
    ["Dust and fan cleaning", "Fresh thermal paste", "About 1 hour"],
    ["Windows setup", "Drivers + basic apps", "Data backup on request"],
    ["Compatibility check", "Install RAM or SSD", "Tested after install"],
  ],
];

/* =====================================================
   ផ្នែកទី ១០: ទំព័រ Category (#cat-1 .. #cat-8)
   គូរកាតផលិតផល ៣ ក្នុង Category (រូប, ឈ្មោះ, specs, តម្លៃ, ប៊ូតុង)
   ===================================================== */
function renderCat() {
  var t = T[lang],
    i = catIdx; // i = លេខ Category (0..7)

  // ដាក់ចំណងជើង Category
  document.getElementById("cath").textContent = t["n" + (i + 1)];

  // P[i].map(...) = ដើរគ្រប់ផលិតផលក្នុង Category (j = 0,1,2)
  document.getElementById("catlist").innerHTML = P[i]
    .map(function (p, j) {
      // កែថ្មី: ប្រើ G[i] សម្រាប់គ្រប់ Category (រួមទាំង Keyboard)
      var pics = G[i],
        // ផលិតផលទី j ប្រើរូបទី j ជារូបធំ (j % ប្រវែង ការពារកុំឱ្យលើស)
        imageIndex = j % pics.length;

      return (
        '<article class="pcard"><div class="pic"><span class="tier">' +
        t["t" + j] + // ស្លាក Basic / Popular / Premium
        "</span>" +
        // រូបធំ
        '<div class="product-gallery"><img class="gallery-main" src="' +
        pics[imageIndex] +
        '" alt="' +
        p[0] +
        '" loading="lazy"><div class="gallery-thumbs">' +
        // រូបតូចៗ (thumbnail) ខាងក្រោម
        pics
          .map(function (src, k) {
            return (
              '<button type="button" class="gallery-thumb' +
              (k === imageIndex ? " active" : "") +
              '" data-src="' +
              src +
              '" aria-label="View image ' +
              (k + 1) +
              '"><img src="' +
              src +
              '" alt="" loading="lazy"></button>'
            );
          })
          .join("") +
        "</div></div>" +
        // ផ្នែកព័ត៌មាន: ឈ្មោះ, ពិពណ៌នា, specs
        '</div><div class="pbody"><h3>' +
        p[0] +
        "</h3><p>" +
        (lang === "km" ? p[1] : p[2]) +
        "</p><ul>" +
        S[i][j]
          .map(function (s) {
            return "<li>" + s + "</li>";
          })
          .join("") +
        // តម្លៃ + ការធានា (Category ទី 8 = សេវា ប្រើ warr2)
        '</ul><div class="pfoot"><strong>$' +
        p[3] +
        "</strong><span>" +
        (i === 7 ? t.warr2 : t.warr) +
        // ប៊ូតុង Telegram និងទូរស័ព្ទ
        '</span></div><div class="row"><a class="btn" href="https://t.me/yourshop" target="_blank" rel="noopener">' +
        t.ask +
        '</a><a class="btn alt" href="tel:+85512345678">' +
        t.call +
        "</a></div></div></article>"
      );
    })
    .join("");

  // ធ្វើឱ្យ thumbnail ចុចបាន: ចុចរូបតូច => ប្តូររូបធំ
  document.querySelectorAll(".product-gallery").forEach(function (gallery) {
    var main = gallery.querySelector(".gallery-main");
    gallery.querySelectorAll(".gallery-thumb").forEach(function (button) {
      button.addEventListener("click", function () {
        main.src = button.dataset.src; // ប្តូររូបធំ
        // ដកស្លាក active ចេញពីរូបតូចទាំងអស់ រួចដាក់លើរូបដែលចុច
        gallery.querySelectorAll(".gallery-thumb").forEach(function (thumb) {
          thumb.classList.remove("active");
        });
        button.classList.add("active");
      });
    });
  });
}

/* =====================================================
   ផ្នែកទី ១១: view() = ជ្រើសទំព័រតាម URL hash
   - #all       => ទំព័រ "ផលិតផលទាំងអស់"
   - #cat-1..8  => ទំព័រ Category
   - ផ្សេងទៀត  => ទំព័រដើម (main)
   ===================================================== */
function view() {
  var h = location.hash,
    m = /^#cat-([1-8])$/.exec(h), // m = ត្រូវនឹង #cat-1..#cat-8 ឬអត់
    a = h === "#all";

  // លាក់/បង្ហាញទំព័រនីមួយៗ
  document.querySelector("main").hidden = a || !!m;
  document.getElementById("allview").hidden = !a;
  document.getElementById("catview").hidden = !m;

  if (m) {
    // ទំព័រ Category: កត់លេខ Category រួចគូរ
    catIdx = +m[1] - 1;
    renderCat();
    window.scrollTo(0, 0);
  } else {
    catIdx = -1;
    if (a) {
      window.scrollTo(0, 0);
    } else {
      // ទំព័រដើម: ប្រសិនបើ hash ជាឈ្មោះ section (ឧ. #why) រមូរទៅទីនោះ
      var el = document.getElementById(h.slice(1));
      if (el) el.scrollIntoView();
    }
  }
}

// ពេល hash ប្តូរ (ចុចតំណ) ហៅ view() ម្តងទៀត
window.addEventListener("hashchange", view);

// ចាប់ផ្តើមពេលបើកទំព័រ
view();
apply();