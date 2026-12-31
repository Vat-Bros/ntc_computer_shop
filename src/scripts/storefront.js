/* ទិន្នន័យភាសា និង Catalog ត្រូវបានទាញមកពីឯកសារ JSON */
import storefrontData from "../data/storefront-data.json";

const { T, D, CATALOG } = storefrontData;

/* ភាសាបច្ចុប្បន្ន និងប្រភេទ PC ដែលកំពុងបង្ហាញ */
var lang = "km",
  cur = "office";

var TELEGRAM_URL = "https://t.me/ntc_computer";
var PHONE_NUMBER = "+85599556799";

// ប្តូរនៅលើ URL រូបដែលបង្ហាញជាសម្ព័ន្ធ Telegram
function productPhotoUrl(photo) {
  return new URL(photo, document.baseURI).href;
}

// បង្កើតតំណ Telegram ដោយបញ្ចូលសារតាមសុវត្ថិភាពក្នុង URL
function telegramLink(message) {
  return TELEGRAM_URL + "?text=" + encodeURIComponent(message);
}

// បង្ហាញលេខកូដទំនិញពីផលិតផល ឬរូបដែលបានជ្រើស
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

// ទាញលេខកូដរបស់ទំនិញដែលបានជ្រើស
function productCode(product, photo) {
  var variant = productVariant(product, photo);
  return variant ? variant.sku : product.sku;
}

function productCodeBadge(code, condition) {
  return (
    '<span class="product-code' +
    (condition ? " " + escapeHtml(condition) : "") +
    '">' +
    escapeHtml(code) +
    "</span>"
  );
}

// ប្រភេទទី 9 គឺជាប្រភេទសេវា មិនមែនទំនិញថ្មី ឬមួយទឹក
function isRepairService(categoryIndex) {
  return categoryIndex === 8;
}

function productCondition(product, photo) {
  var variant = productVariant(product, photo);
  return (variant && variant.condition) || product.condition || "new";
}

function productConditionLabel(condition) {
  return condition === "second-hand" ? T[lang].condition_second_hand : T[lang].condition_new;
}

function productConditionBadge(condition) {
  if (!condition) return "";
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
  var lines = [
    "Model: " + model,
    "Code: " + code,
  ];
  if (condition) lines.push("Condition: " + condition);
  return lines.concat([
    "Details: " + details,
    "Specifications: " + specs.join(", "),
    "Price: $" + price,
    "Photos:",
    photos.map(productPhotoUrl).join("\n"),
  ]).join("\n");
}

// អានភាសាដែលបានរក្សាទុកពីលើកមុន (localStorage)
try {
  var s = localStorage.getItem("lang");
  if (s === "en" || s === "km") lang = s;
} catch (e) { }

var parts = document.getElementById("parts");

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
  document.getElementById("all-q").placeholder = t.all_ph;
  document.getElementById("visit-telegram").href = telegramLink(
    t.visit_telegram_message
  );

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
  // បន្សែអក្សរពិសេស មុនបញ្ចូលទិន្នន័យទៅជា HTML
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function productName(product) {
  return lang === "km" && product.nameKh ? product.nameKh : product.name;
}

// ស្វែងរកដោយពិនិត្យពាក្យនីមួយៗ ដើម្បីគាំទ្រឃ្លាច្រើនពាក្យ
function searchMatches(text, query) {
  var normalizedText = String(text).normalize("NFKC").toLowerCase(),
    words = String(query).normalize("NFKC").trim().toLowerCase().split(/\s+/);

  return words.every(function (word) {
    return normalizedText.indexOf(word) >= 0;
  });
}

function productCard(p, categoryIndex, tierIndex) {
  var t = T[lang],
    pics = p.gallery || [p.image],
    selectedPhoto = pics.includes(p.image) ? p.image : pics[0],
    selectedCode = productCode(p, selectedPhoto),
    selectedPrice = productPrice(p, selectedPhoto),
    selectedCondition = isRepairService(categoryIndex) ? null : productCondition(p, selectedPhoto),
    description = lang === "km" ? p.descKh : p.descEn,
    name = productName(p),
    tier = typeof tierIndex === "number" ? '<span class="tier">' + escapeHtml(t["t" + tierIndex]) + "</span>" : "";

  return (
    '<article class="pcard"><div class="pic">' +
    tier +
    '<div class="product-gallery"><img class="gallery-main" src="' +
    escapeHtml(selectedPhoto) +
    '" alt="' +
    escapeHtml(name) +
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
    escapeHtml(name) +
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
    escapeHtml(isRepairService(categoryIndex) ? t.warr2 : t.warr) +
    '</span></div><div class="row"><a class="btn" href="' +
    telegramLink(
      productInquiry(
        name,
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

function openImageLightbox(gallery, src, alt) {
  var lightbox = document.getElementById("image-lightbox");
  if (!lightbox) {
    lightbox = document.createElement("div");
    lightbox.id = "image-lightbox";
    lightbox.className = "image-lightbox";
    lightbox.hidden = true;
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.innerHTML =
      '<button type="button" class="image-lightbox-close" aria-label="Close">×</button>' +
      '<button type="button" class="image-lightbox-prev" aria-label="Previous image">‹</button>' +
      '<button type="button" class="image-lightbox-next" aria-label="Next image">›</button>' +
      '<img class="image-lightbox-main" src="" alt="">';
    document.body.appendChild(lightbox);

    var closeButton = lightbox.querySelector(".image-lightbox-close");
    closeButton.addEventListener("click", closeImageLightbox);
    lightbox.querySelector(".image-lightbox-prev").addEventListener("click", function () {
      moveImageLightbox(-1);
    });
    lightbox.querySelector(".image-lightbox-next").addEventListener("click", function () {
      moveImageLightbox(1);
    });
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeImageLightbox();
    });
  }

  lightbox.gallery = gallery;
  var image = lightbox.querySelector(".image-lightbox-main");
  image.src = src;
  image.alt = alt;
  lightbox.hidden = false;
  document.body.classList.add("lightbox-open");
  lightbox.querySelector(".image-lightbox-close").focus();
}

function moveImageLightbox(direction) {
  var lightbox = document.getElementById("image-lightbox");
  if (!lightbox || lightbox.hidden || !lightbox.gallery) return;

  var image = lightbox.querySelector(".image-lightbox-main"),
    buttons = Array.from(lightbox.gallery.querySelectorAll(".gallery-thumb")),
    currentIndex = buttons.findIndex(function (button) {
      return button.dataset.src === image.src.replace(location.origin + "/", "");
    });
  if (currentIndex < 0) {
    currentIndex = buttons.findIndex(function (button) {
      return button.dataset.src === image.getAttribute("src");
    });
  }
  if (!buttons.length) return;

  var nextIndex = (currentIndex + direction + buttons.length) % buttons.length,
    nextButton = buttons[nextIndex],
    nextSrc = nextButton.dataset.src,
    card = lightbox.gallery.closest(".pcard");
  image.src = nextSrc;
  image.alt = card ? card.querySelector("h3").dataset.name : image.alt;
  nextButton.click();
}

function closeImageLightbox() {
  var lightbox = document.getElementById("image-lightbox");
  if (!lightbox) return;
  lightbox.hidden = true;
  document.body.classList.remove("lightbox-open");
}

document.addEventListener("keydown", function (event) {
  var lightbox = document.getElementById("image-lightbox");
  if (!lightbox || lightbox.hidden) return;
  if (event.key === "Escape") closeImageLightbox();
  if (event.key === "ArrowLeft") moveImageLightbox(-1);
  if (event.key === "ArrowRight") moveImageLightbox(1);
});

function bindProductGalleries(root) {
  root.querySelectorAll(".product-gallery").forEach(function (gallery) {
    var main = gallery.querySelector(".gallery-main");
    main.setAttribute("role", "button");
    main.setAttribute("tabindex", "0");
    main.setAttribute("aria-label", "View full-size image");
    main.addEventListener("click", function () {
      openImageLightbox(gallery, main.src, main.alt);
    });
    main.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openImageLightbox(gallery, main.src, main.alt);
      }
    });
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
          var categoryIndex = CATALOG.findIndex(function (category) {
            return category.items.indexOf(product) >= 0;
          });
          var condition = isRepairService(categoryIndex)
            ? null
            : productCondition(product, button.dataset.src);
          if (codeLabel) {
            codeLabel.textContent = code;
            codeLabel.className = condition
              ? "product-code " + condition
              : "product-code";
          }
          if (priceLabel) priceLabel.textContent = "$" + price;
          if (conditionLabel) {
            if (condition) {
              conditionLabel.textContent = productConditionLabel(condition);
              conditionLabel.className = "product-condition " + condition;
            } else {
              conditionLabel.remove();
            }
          }
          inquiry.href = telegramLink(
            productInquiry(
              productName(product),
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
      if (searchMatches(hay, q)) categoryMatches.push(i);
    });

    if (!categoryMatches.length) {
      CATALOG.forEach(function (category, i) {
        category.items.forEach(function (p) {
          var hay = [
            p.name,
            p.nameKh || "",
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
            isRepairService(i) ? "" : productCondition(p),
            isRepairService(i) ? "" : T.km.condition_new,
            isRepairService(i) ? "" : T.km.condition_second_hand,
            isRepairService(i) ? "" : T.en.condition_new,
            isRepairService(i) ? "" : T.en.condition_second_hand,
          ]
            .join(" ")
            .toLowerCase();
          if (searchMatches(hay, q)) matches.push({ product: p, categoryIndex: i });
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
          escapeHtml(productName(p)) +
          "</b>" +
          productCodeBadge(productCodes(p).join(", "), isRepairService(openIdx) ? null : productCondition(p)) +
          productConditionBadge(isRepairService(openIdx) ? null : productCondition(p)) +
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
            productName(p),
            lang === "km" ? p.descKh : p.descEn,
            p.specs,
            productPrices(p).join(" / "),
            p.gallery,
            productCodes(p).join(", "),
            isRepairService(openIdx) ? null : productCondition(p)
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
    return (
      '<section class="all-category"><div class="all-category-heading"><h3><a href="#cat-' +
      (i + 1) +
      '">' +
      escapeHtml(t["n" + (i + 1)]) +
      " →</a></h3><p>" +
      escapeHtml(t["d" + (i + 1)]) +
      "</p></div><div class=\"cgrid all-products-grid\">" +
      category.items
        .map(function (p) {
          return productCard(p, i);
        })
        .join("") +
      "</div></section>"
    );
  }).join("");

  bindProductGalleries(document.getElementById("alllist"));
  filterAll();
}

function filterAll() {
  var q = document.getElementById("all-q").value.trim().toLowerCase(),
    sections = document.querySelectorAll(".all-category"),
    matches = 0;

  sections.forEach(function (section, i) {
    var categoryName = i + 1,
      categoryText = [
        T.km["n" + categoryName],
        T.km["d" + categoryName],
        T.en["n" + categoryName],
        T.en["d" + categoryName],
      ]
        .join(" ")
        .toLowerCase(),
      categoryMatches = !!q && searchMatches(categoryText, q),
      cards = section.querySelectorAll(".pcard");

    CATALOG[i].items.forEach(function (p, j) {
      var hay = [
        p.name,
        p.nameKh || "",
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
        isRepairService(i) ? "" : productCondition(p),
        isRepairService(i) ? "" : T.km.condition_new,
        isRepairService(i) ? "" : T.km.condition_second_hand,
        isRepairService(i) ? "" : T.en.condition_new,
        isRepairService(i) ? "" : T.en.condition_second_hand,
      ]
        .join(" ")
        .toLowerCase();
      var visible = !q || categoryMatches || searchMatches(hay, q);
      cards[j].hidden = !visible;
      if (visible) matches++;
    });

    section.hidden = q && !section.querySelector(".pcard:not([hidden])");
  });

  document.getElementById("all-nores").hidden = !q || matches > 0;
}

document.getElementById("all-q").addEventListener("input", filterAll);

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