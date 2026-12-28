/* =====================================================
   ផ្នែកទី ១: T = អត្ថបទពីរភាសា (km = ខ្មែរ, en = English)
   - HTML ណាដែលមាន data-i="h1" នឹងយកអត្ថបទពី T[lang].h1
   - n1..n9 = ឈ្មោះ Category, d1..d9 = ពិពណ៌នា Category
   ===================================================== */
import storefrontData from "../data/storefront-data.json";

const { T, D, CATALOG } = storefrontData;

/* =====================================================
   ផ្នែកទី ៣: ភាសា និងបង្ហាញ PC Build
   ===================================================== */
// lang = ភាសាបច្ចុប្បន្ន, cur = PC build ដែលកំពុងបង្ហាញ
var lang = "km",
  cur = "office";

var TELEGRAM_URL = "https://t.me/vatbros";
var PHONE_NUMBER = "+855979728684";

function productPhotoUrl(photo) {
  return new URL(photo, document.baseURI).href;
}

function telegramLink(message) {
  return TELEGRAM_URL + "?text=" + encodeURIComponent(message);
}

function productCodes(product) {
  return product.variants
    ? product.variants.map(function (variant) {
        return variant.sku;
      })
    : [product.sku];
}

function productVariant(product, photo) {
  if (!product.variants) return null;

  var photos = product.gallery || [product.image],
    photoIndex = photos.indexOf(photo);
  return product.variants[photoIndex >= 0 ? photoIndex : 0];
}

function productCode(product, photo) {
  var variant = productVariant(product, photo);
  return variant ? variant.sku : product.sku;
}

function productCodeBadge(code, condition) {
  return (
    '<span class="product-code ' +
    (condition || "new") +
    '">' +
    escapeHtml(code) +
    "</span>"
  );
}

function productCondition(product, photo) {
  var variant = productVariant(product, photo);
  return (variant && variant.condition) || product.condition || "new";
}

function productConditionLabel(condition) {
  return condition === "second-hand" ? T[lang].condition_second_hand : T[lang].condition_new;
}

function productConditionBadge(condition) {
  return (
    '<span class="product-condition ' +
    condition +
    '">' +
    escapeHtml(productConditionLabel(condition)) +
    "</span>"
  );
}

function productPrices(product) {
  return product.variants
    ? product.variants.map(function (variant) {
        return variant.price;
      })
    : [product.price];
}

function productPrice(product, photo) {
  var variant = productVariant(product, photo);
  return variant ? variant.price : product.price;
}

function productInquiry(model, details, specs, price, photos, code, condition) {
  return [
    "Model: " + model,
    "Code: " + code,
    "Condition: " + (condition || "new"),
    "Details: " + details,
    "Specifications: " + specs.join(", "),
    "Price: $" + price,
    "Photos:",
    photos.map(productPhotoUrl).join("\n"),
  ].join("\n");
}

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

  // ដាក់រូប PC តាមឈ្មោះ assets/pc-office.webp ជាដើម
  var photo = document.getElementById("pcphoto");
  photo.src = "assets/pc-" + k + ".webp";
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

  var pcName =
    k === "office"
      ? "Office PC"
      : k === "gaming"
        ? "Gaming PC"
        : "Editing PC";
  var telegramButton = document.getElementById("pc-telegram");
  var pcSpecs = Object.keys(d)
    .filter(function (part) {
      return part !== "t";
    })
    .map(function (part) {
      return part + ": " + (d[part] === "@" ? T[lang].igpu : d[part]);
    })
    .join("\n");
  telegramButton.href = telegramLink(
    [
      "Model: " + pcName,
      "Details:\n" + pcSpecs,
      "Price: $" + d.t,
      "Photo:\n" + productPhotoUrl("assets/pc-" + k + ".webp"),
    ].join("\n")
  );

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
   ផ្នែកទី ៤: ស្វែងរក Category និងផលិតផល (filt)
   - បើត្រូវនឹង Category បង្ហាញកាត Category; បើមិនដូច្នោះទេបង្ហាញផលិតផល
   ===================================================== */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function productCard(p, categoryIndex, tierIndex) {
  var t = T[lang],
    pics = p.gallery || [p.image],
    selectedPhoto = pics.includes(p.image) ? p.image : pics[0],
    selectedCode = productCode(p, selectedPhoto),
    selectedPrice = productPrice(p, selectedPhoto),
    selectedCondition = productCondition(p, selectedPhoto),
    description = lang === "km" ? p.descKh : p.descEn,
    tier = typeof tierIndex === "number" ? '<span class="tier">' + escapeHtml(t["t" + tierIndex]) + "</span>" : "";

  return (
    '<article class="pcard"><div class="pic">' +
    tier +
    '<div class="product-gallery"><img class="gallery-main" src="' +
    escapeHtml(selectedPhoto) +
    '" alt="' +
    escapeHtml(p.name) +
    '" loading="lazy"><div class="gallery-thumbs">' +
    pics
      .map(function (src, imageIndex) {
        return (
          '<button type="button" class="gallery-thumb' +
          (src === selectedPhoto ? " active" : "") +
          '" data-src="' +
          escapeHtml(src) +
          '" aria-label="View image ' +
          (imageIndex + 1) +
          '"><img src="' +
          escapeHtml(src) +
          '" alt="" loading="lazy"></button>'
        );
      })
      .join("") +
    "</div></div></div><div class=\"pbody\"><h3 data-name=\"" +
    escapeHtml(p.name) +
    '">' +
    escapeHtml(p.name) +
    productCodeBadge(selectedCode, selectedCondition) +
    productConditionBadge(selectedCondition) +
    "</h3><p>" +
    escapeHtml(description) +
    "</p><ul>" +
    p.specs
      .map(function (spec) {
        return "<li>" + escapeHtml(spec) + "</li>";
      })
      .join("") +
    '</ul><div class="pfoot"><strong>$' +
      escapeHtml(selectedPrice) +
    "</strong><span>" +
    escapeHtml(categoryIndex === 8 ? t.warr2 : t.warr) +
    '</span></div><div class="row"><a class="btn" href="' +
    telegramLink(
      productInquiry(
        p.name,
        description,
        p.specs,
        selectedPrice,
        [selectedPhoto],
        selectedCode,
        selectedCondition
      )
    ) +
    '" target="_blank" rel="noopener">' +
    escapeHtml(t.ask) +
    '</a><a class="btn alt" href="tel:' +
    PHONE_NUMBER +
    '">' +
    escapeHtml(t.call) +
    "</a></div></div></article>"
  );
}

function bindProductGalleries(root) {
  root.querySelectorAll(".product-gallery").forEach(function (gallery) {
    var main = gallery.querySelector(".gallery-main");
    gallery.querySelectorAll(".gallery-thumb").forEach(function (button) {
      button.addEventListener("click", function () {
        main.src = button.dataset.src;
        gallery.querySelectorAll(".gallery-thumb").forEach(function (thumb) {
          thumb.classList.remove("active");
        });
        button.classList.add("active");

        var card = gallery.closest(".pcard"),
          inquiry = card.querySelector(".row .btn"),
          name = card.querySelector("h3").dataset.name,
          product = CATALOG.flatMap(function (category) {
            return category.items;
          }).find(function (item) {
            return item.name === name;
          });
        if (product) {
          var description = lang === "km" ? product.descKh : product.descEn;
          var code = productCode(product, button.dataset.src);
          var price = productPrice(product, button.dataset.src);
          var codeLabel = card.querySelector(".product-code");
          var priceLabel = card.querySelector(".pfoot strong");
          var conditionLabel = card.querySelector(".product-condition");
          var condition = productCondition(product, button.dataset.src);
          if (codeLabel) {
            codeLabel.textContent = code;
            codeLabel.className = "product-code " + condition;
          }
          if (priceLabel) priceLabel.textContent = "$" + price;
          if (conditionLabel) {
            conditionLabel.textContent = productConditionLabel(condition);
            conditionLabel.className = "product-condition " + condition;
          }
          inquiry.href = telegramLink(
            productInquiry(
              product.name,
              description,
              product.specs,
              price,
              [button.dataset.src],
              code,
              condition
            )
          );
        }
      });
    });
  });
}

function filt() {
  var q = document.getElementById("q").value.trim().toLowerCase(),
    categories = document.querySelector(".grid"),
    results = document.getElementById("search-results"),
    categoryCards = categories.querySelectorAll(".item"),
    categoryMatches = [],
    matches = [];

  if (q) {
    CATALOG.forEach(function (_, i) {
      var j = i + 1,
        hay = [T.km["n" + j], T.km["d" + j], T.en["n" + j], T.en["d" + j]]
          .join(" ")
          .toLowerCase();
      if (hay.indexOf(q) > -1) categoryMatches.push(i);
    });

    if (!categoryMatches.length) {
      CATALOG.forEach(function (category, i) {
        category.items.forEach(function (p) {
          var hay = [
            p.name,
            p.descKh,
            p.descEn,
            "$" + p.price,
            productPrices(p)
              .map(function (price) {
                return "$" + price;
              })
              .join(" "),
            p.specs.join(" "),
            productCodes(p).join(" "),
            productCondition(p),
            T.km.condition_new,
            T.km.condition_second_hand,
            T.en.condition_new,
            T.en.condition_second_hand,
          ]
            .join(" ")
            .toLowerCase();
          if (hay.indexOf(q) > -1) matches.push({ product: p, categoryIndex: i });
        });
      });
    }
  }

  categoryCards.forEach(function (card, i) {
    card.hidden = !!q && categoryMatches.length > 0 && categoryMatches.indexOf(i) < 0;
  });
  categories.hidden = !!q && !categoryMatches.length;
  results.hidden = !q || categoryMatches.length > 0;

  results.innerHTML = matches
    .map(function (match) {
      return productCard(match.product, match.categoryIndex);
    })
    .join("");
  bindProductGalleries(results);

  var r = document.getElementById("nores");
  r.textContent = T[lang].nores;
  r.hidden = !q || categoryMatches.length > 0 || matches.length > 0;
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
    c = CATALOG[openIdx].items, // ផលិតផលក្នុង Category នេះ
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
          p.name +
          "</b>" +
          productCodeBadge(productCodes(p).join(", "), productCondition(p)) +
          productConditionBadge(productCondition(p)) +
          "<span>" +
          escapeHtml(lang === "km" ? p.descKh : p.descEn) +
          "</span></div><strong>$" +
          escapeHtml(productPrices(p).join(" / $")) +
          "</strong></div>"
        );
      })
      .join("") +
    '<a class="btn" href="' +
    telegramLink(
      c
        .map(function (p) {
          return productInquiry(
            p.name,
            lang === "km" ? p.descKh : p.descEn,
            p.specs,
            productPrices(p).join(" / "),
            p.gallery,
            productCodes(p).join(", "),
            productCondition(p)
          );
        })
        .join("\n\n")
    ) +
    '" target="_blank" rel="noopener">' +
    t.ask +
    "</a>";
  document.getElementById("cx").addEventListener("click", closeM);
}

// ពេលចុចកាត Category: ប្តូរ hash ទៅ #cat-1..#cat-9 (view() នឹងបង្ហាញទំព័រ)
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
  document.getElementById("alllist").innerHTML = CATALOG.map(function (category, i) {
    var image = category.items[0].image,
      productsId = "all-products-" + i;
    return (
      '<div class="allc"><div class="allc-head"><button class="allc-toggle" type="button" aria-expanded="false" aria-controls="' +
      productsId +
      '" aria-label="' +
      t["n" + (i + 1)] +
      '"><div class="pic"><img src="' +
      image +
      '" alt="' +
      t["n" + (i + 1)] +
      '" loading="lazy"></div><span class="allc-chevron" aria-hidden="true">⌄</span></button><div class="allc-title"><h3><a href="#cat-' +
      (i + 1) +
      '">' +
      t["n" + (i + 1)] +
      " →</a></h3><p>" +
      t["d" + (i + 1)] +
      "</p></div></div><div class=\"allc-products\" id=\"" +
      productsId +
      '" hidden>' +
      // បញ្ជីផលិតផលក្នុង Category
      category.items
        .map(function (p) {
          return (
            '<details class="all-product" name="all-products-' +
            i +
            '"><summary class="prow"><div><b>' +
            p.name +
            "</b>" +
            productCodeBadge(productCodes(p).join(", "), productCondition(p)) +
            productConditionBadge(productCondition(p)) +
            "<span>" +
            escapeHtml(lang === "km" ? p.descKh : p.descEn) +
            '</span></div><div class="all-product-price"><strong>$' +
            escapeHtml(productPrices(p).join(" / $")) +
            '</strong><span class="all-product-chevron" aria-hidden="true">⌄</span></div></summary><div class="all-product-photo"><img src="' +
            p.image +
            '" alt="' +
            p.name +
            '" loading="lazy"></div></details>'
          );
        })
        .join("") +
      "</div></div>"
    );
  }).join("");

  document.querySelectorAll(".allc-toggle").forEach(function (button) {
    button.addEventListener("click", function () {
      var expanded = button.getAttribute("aria-expanded") === "true",
        products = document.getElementById(button.getAttribute("aria-controls"));
      button.setAttribute("aria-expanded", String(!expanded));
      products.hidden = expanded;
    });
  });
}

var catIdx = -1; // Category ដែលកំពុងមើល (-1 = មិនមែនទំព័រ Category)

/* =====================================================
   ផ្នែកទី ១០: ទំព័រ Category (#cat-1 .. #cat-9)
   គូរកាតផលិតផល ៣ ក្នុង Category (រូប, ឈ្មោះ, specs, តម្លៃ, ប៊ូតុង)
   ===================================================== */
function renderCat() {
  var t = T[lang],
    i = catIdx; // i = លេខ Category (0..8)

  // ដាក់ចំណងជើង Category
  document.getElementById("cath").textContent = t["n" + (i + 1)];

  // ដើរគ្រប់ផលិតផលក្នុង Category
  document.getElementById("catlist").innerHTML = CATALOG[i].items
    .map(function (p, j) {
      return productCard(p, i, j);
    })
    .join("");
  bindProductGalleries(document.getElementById("catlist"));
}

/* =====================================================
   ផ្នែកទី ១១: view() = ជ្រើសទំព័រតាម URL hash
   - #all       => ទំព័រ "ផលិតផលទាំងអស់"
   - #cat-1..9  => ទំព័រ Category
   - ផ្សេងទៀត  => ទំព័រដើម (main)
   ===================================================== */
function view() {
  var h = location.hash,
    m = /^#cat-([1-9])$/.exec(h), // m = ត្រូវនឹង #cat-1..#cat-9 ឬអត់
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