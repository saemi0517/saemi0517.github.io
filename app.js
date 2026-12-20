/* ============================================================
   오늘의 핫딜 — 사이트 설정 (SITE_CONFIG)
   제목·문구·데이터 경로는 여기만 바꾸면 페이지에 반영됩니다.
   ============================================================ */
const SITE_CONFIG = {
  title: "오늘의 핫딜",                 // 사이트 제목 (탭 제목·헤더·푸터에 반영)
  tagline: "돈 아끼는 소비, 딱딜",        // 헤더 로고 옆 한 줄 소개
  headlineMain: "오늘의 핫딜",           // 히어로 큰 제목 1번째 줄
  headlineAccent: "특가만 딱 골라봤어요", // 히어로 큰 제목 2번째 줄 (파란 강조)
  description: [
    "오늘 올라온 핫딜을 쿠팡·토스쇼핑에서 한곳에 모았어요.",
    "가격과 할인율은 각 쇼핑몰 페이지 기준이에요.",
  ],
  dealsUrl: "deals.json",               // 핫딜 데이터 파일 경로
  countdownToMidnight: true,            // true → "오늘 자정까지 HH:MM:SS 남음" 표시
};

/* ============================================================
   아래는 사이트 동작 코드입니다. (수정 불필요)
   ============================================================ */

const SOURCE_META = {
  coupang: { label: "쿠팡", cta: "쿠팡에서 지금 가격 보기" },
  toss: { label: "토스쇼핑", cta: "토스쇼핑에서 지금 가격 보기" },
  other: { label: "기타", cta: "상품 보러 가기" },
};

const SOURCE_ALIASES = {
  coupang: "coupang",
  "쿠팡": "coupang",
  "쿠팡파트너스": "coupang",
  "coupang partners": "coupang",
  toss: "toss",
  "토스": "toss",
  "토스쇼핑": "toss",
  "toss shopping": "toss",
  "toss shop": "toss",
  "toss_shop": "toss",
};

const state = {
  deals: [],
  filter: "all",
  updatedAt: null,
  loadFailed: false,
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/* ---------- 작은 도우미 ---------- */

function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(String(value).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : null;
}

function formatWon(value) {
  return `${Math.round(value).toLocaleString("ko-KR")}원`;
}

function formatCount(value) {
  return value.toLocaleString("ko-KR");
}

function normalizeSource(raw) {
  const text = String(raw ?? "").trim();
  const key = text.toLowerCase();
  if (SOURCE_ALIASES[key]) return SOURCE_ALIASES[key];
  if (SOURCE_ALIASES[text]) return SOURCE_ALIASES[text];
  return "other";
}

function isHttpUrl(url) {
  return /^https?:\/\//i.test(String(url || "").trim());
}

function normalizeDeal(raw, index) {
  if (!raw || typeof raw !== "object") return null;
  const title = String(raw.title ?? "").trim();
  if (!title) return null;

  const price = toNumber(raw.price);
  const originalPrice = toNumber(raw.originalPrice ?? raw.original_price ?? raw.listPrice);
  let discount = toNumber(raw.discount ?? raw.discountRate ?? raw.discountPercent);
  if (discount === null && price !== null && originalPrice && originalPrice > price) {
    discount = Math.round((1 - price / originalPrice) * 100);
  }

  const sourceKey = normalizeSource(raw.source ?? raw.store ?? raw.sourceLabel ?? raw.source_label);

  return {
    id: String(raw.id ?? `deal-${index + 1}`),
    title,
    source: sourceKey,
    sourceLabel: SOURCE_META[sourceKey].label,
    category: String(raw.category ?? "").trim(),
    image: String(raw.image ?? raw.imageUrl ?? raw.image_url ?? "").trim(),
    imageAlt: String(raw.imageAlt ?? raw.image_alt ?? title).trim(),
    price,
    originalPrice,
    discount: discount !== null && discount > 0 ? Math.round(discount) : null,
    rating: toNumber(raw.rating),
    reviews: toNumber(raw.reviews ?? raw.reviewCount ?? raw.review_count),
    note: String(raw.note ?? raw.comment ?? "").trim(),
    url: String(raw.url ?? raw.link ?? "").trim(),
    isSample: raw.isSample === true || raw.is_sample === true || raw.sample === true,
    soldOut: raw.soldOut === true || raw.sold_out === true,
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* ---------- 설정 반영 ---------- */

function applyConfig() {
  const cfg = SITE_CONFIG;
  document.title = cfg.title;

  const ogTitle = $('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute("content", cfg.title);
  const ogDesc = $('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute("content", cfg.description.join(" "));

  $("#brandName").textContent = cfg.title;
  $("#brandTagline").textContent = cfg.tagline;
  $("#headlineMain").textContent = cfg.headlineMain;
  $("#headlineAccent").textContent = cfg.headlineAccent;

  const heroDesc = $("#heroDesc");
  heroDesc.innerHTML = "";
  cfg.description.forEach((line) => {
    const p = document.createElement("p");
    p.textContent = line;
    heroDesc.appendChild(p);
  });

  const footerCopy = $(".footer-copy");
  if (footerCopy) footerCopy.innerHTML = `© <span id="year">${new Date().getFullYear()}</span> ${escapeHtml(cfg.title)}`;
}

/* ---------- 머리말 칩(날짜·카운트다운) ---------- */

function formatDateChip(dateStr) {
  let d = null;
  if (dateStr) {
    const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  if (!d || Number.isNaN(d.getTime())) d = new Date();
  return `${d.getMonth() + 1}월 ${d.getDate()}일 기준`;
}

function startCountdown() {
  const chip = $("#timerChip");
  if (!SITE_CONFIG.countdownToMidnight) {
    chip.hidden = true;
    return;
  }
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    const remain = Math.max(0, Math.floor((midnight - now) / 1000));
    const h = Math.floor(remain / 3600);
    const m = Math.floor((remain % 3600) / 60);
    const s = remain % 60;
    chip.textContent = `오늘 자정까지 ${pad(h)}:${pad(m)}:${pad(s)} 남음`;
    chip.hidden = false;
  };
  tick();
  setInterval(tick, 1000);
}

/* ---------- 데이터 불러오기 ---------- */

async function loadDeals() {
  const res = await fetch(SITE_CONFIG.dealsUrl, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const list = Array.isArray(data) ? data : Array.isArray(data && data.deals) ? data.deals : [];
  const updatedAt = Array.isArray(data) ? null : data && data.updatedAt ? data.updatedAt : null;

  state.deals = list.map(normalizeDeal).filter(Boolean);
  state.updatedAt = updatedAt;
  state.loadFailed = false;
}

/* ---------- 렌더링 ---------- */

function filteredDeals() {
  if (state.filter === "all") return state.deals;
  return state.deals.filter((deal) => deal.source === state.filter);
}

function updateCounts() {
  const counts = {
    all: state.deals.length,
    coupang: state.deals.filter((d) => d.source === "coupang").length,
    toss: state.deals.filter((d) => d.source === "toss").length,
  };
  $$(".filter-tab").forEach((tab) => {
    const key = tab.dataset.filter;
    const badge = $(".tab-count", tab);
    if (badge) badge.textContent = key in counts ? counts[key] : "";
  });
}

function updateDateChip() {
  const chip = $("#dateChip");
  chip.textContent = formatDateChip(state.updatedAt);
}

function updateStats(deals) {
  const el = $("#heroStats");
  const discounts = deals.map((d) => d.discount).filter((d) => typeof d === "number" && d > 0);
  if (!deals.length) {
    el.textContent = "";
    return;
  }
  const parts = [];
  if (discounts.length) {
    const max = Math.max(...discounts);
    const avg = Math.round(discounts.reduce((a, b) => a + b, 0) / discounts.length);
    parts.push(`최대 <span class="stat-num">${max}%</span>`);
    parts.push(`평균 <span class="stat-num">${avg}%</span> 할인`);
  }
  parts.push(`<span class="stat-num stat-num-count">${deals.length}개</span>`);
  el.innerHTML = parts.join(' <span class="stat-dot">·</span> ');
}

function updateSampleNotice() {
  const notice = $("#sampleNotice");
  const hasDeals = state.deals.length > 0;
  const allSample = hasDeals && state.deals.every((d) => d.isSample);
  notice.hidden = !allSample;
}

function cardTemplate(deal) {
  const meta = SOURCE_META[deal.source];
  const isPlaceholderLink = deal.isSample || !isHttpUrl(deal.url);
  const href = isPlaceholderLink ? "#" : escapeHtml(deal.url);

  const discountHtml = deal.discount
    ? `<span class="discount-badge" aria-label="${deal.discount}% 할인">${deal.discount}% <small>할인</small></span>`
    : "";

  const sampleHtml = deal.isSample
    ? `<span class="sample-tag" title="화면 확인용 샘플 상품입니다">샘플</span>`
    : deal.soldOut
      ? `<span class="soldout-tag">품절</span>`
      : "";

  const imageHtml = deal.image
    ? `<img class="deal-image" src="${escapeHtml(deal.image)}" alt="${escapeHtml(deal.imageAlt)}" loading="lazy" decoding="async">`
    : `<span class="image-fallback" aria-hidden="true">이미지 준비 중</span>`;

  const metaItems = [];
  metaItems.push(
    `<span class="source-badge"><i class="source-dot" aria-hidden="true"></i>${escapeHtml(deal.sourceLabel)}</span>`
  );
  const details = [];
  if (deal.category) details.push(`<span class="meta-item">${escapeHtml(deal.category)}</span>`);
  if (deal.rating !== null) details.push(`<span class="meta-item meta-rating">★ ${deal.rating.toFixed(1)}</span>`);
  if (deal.reviews !== null) details.push(`<span class="meta-item">리뷰 ${formatCount(deal.reviews)}개</span>`);

  const priceParts = [];
  if (deal.price !== null) {
    if (deal.discount) priceParts.push(`<span class="price-discount">${deal.discount}%</span>`);
    priceParts.push(`<strong class="price-now">${formatWon(deal.price)}</strong>`);
  }

  const subParts = [];
  if (deal.originalPrice && deal.price !== null && deal.originalPrice > deal.price) {
    subParts.push(`<del class="price-was">${formatWon(deal.originalPrice)}</del>`);
    subParts.push(`<span class="price-save">${formatWon(deal.originalPrice - deal.price)} 아껴요</span>`);
  }
  const priceSubHtml = subParts.length ? `<div class="price-sub">${subParts.join("")}</div>` : "";
  const priceHtml = priceParts.length ? `<div class="deal-price">${priceParts.join("")}</div>` : "";

  const noteHtml = deal.note ? `<p class="deal-note">${escapeHtml(deal.note)}</p>` : "";

  const ctaAttrs = isPlaceholderLink
    ? `href="#" data-placeholder="true"`
    : `href="${href}" target="_blank" rel="noopener sponsored nofollow"`;

  const ctaLabel = deal.isSample ? `${meta.cta}` : meta.cta;

  return `
    <article class="deal-card source-${deal.source}${deal.isSample ? " is-sample" : ""}${deal.soldOut ? " is-soldout" : ""}" data-source="${deal.source}" data-id="${escapeHtml(deal.id)}">
      <div class="deal-media">
        ${discountHtml}
        ${sampleHtml}
        ${imageHtml}
      </div>
      <div class="deal-body">
        <div class="deal-meta">
          ${metaItems.join("")}
          ${details.join("")}
        </div>
        <h3 class="deal-title">${escapeHtml(deal.title)}</h3>
        ${priceHtml}
        ${priceSubHtml}
        ${noteHtml}
        <div class="deal-actions">
          <a class="deal-cta" ${ctaAttrs} aria-label="${escapeHtml(ctaLabel)}">${escapeHtml(ctaLabel)}</a>
        </div>
      </div>
    </article>
  `;
}

function bindImageFallbacks(root) {
  $$("img.deal-image", root).forEach((img) => {
    img.addEventListener("error", () => {
      const media = img.closest(".deal-media");
      if (!media) return;
      img.remove();
      const fallback = document.createElement("span");
      fallback.className = "image-fallback";
      fallback.setAttribute("aria-hidden", "true");
      fallback.textContent = "이미지 준비 중";
      media.appendChild(fallback);
    });
  });
}

function bindPlaceholderLinks(root) {
  $$('a.deal-cta[data-placeholder="true"]', root).forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      showToast("샘플 카드라 실제 상품 링크가 없어요. deals.json에 실제 상품을 넣으면 연결돼요.");
    });
  });
}

function render() {
  const grid = $("#dealsGrid");
  const empty = $("#emptyState");
  const error = $("#errorState");

  if (state.loadFailed) {
    grid.innerHTML = "";
    grid.hidden = true;
    empty.hidden = true;
    error.hidden = false;
    updateStats([]);
    return;
  }

  error.hidden = true;
  const deals = filteredDeals();

  updateDateChip();
  updateCounts();
  updateStats(deals);
  updateSampleNotice();

  if (!deals.length) {
    grid.innerHTML = "";
    grid.hidden = true;
    empty.hidden = false;
    return;
  }

  grid.hidden = false;
  empty.hidden = true;
  grid.innerHTML = deals.map(cardTemplate).join("");
  bindImageFallbacks(grid);
  bindPlaceholderLinks(grid);
}

/* ---------- 상호작용 ---------- */

let toastTimer = null;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.hidden = false;
  requestAnimationFrame(() => toast.classList.add("is-visible"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
    setTimeout(() => {
      toast.hidden = true;
    }, 220);
  }, 2600);
}

function setFilter(filter) {
  state.filter = filter;
  $$(".filter-tab").forEach((tab) => {
    const active = tab.dataset.filter === filter;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });
  render();
}

function bindEvents() {
  $$(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => setFilter(tab.dataset.filter));
  });

  $("#emptyResetBtn").addEventListener("click", () => setFilter("all"));

  $("#retryBtn").addEventListener("click", () => init());

  $("#shareBtn").addEventListener("click", async () => {
    const shareData = {
      title: SITE_CONFIG.title,
      text: SITE_CONFIG.description.join(" "),
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      showToast("페이지 주소를 복사했어요.");
    } catch (err) {
      if (err && err.name === "AbortError") return;
      showToast("주소를 복사하지 못했어요. 주소창의 링크를 복사해 주세요.");
    }
  });
}

/* ---------- 시작 ---------- */

async function init() {
  try {
    await loadDeals();
  } catch (err) {
    console.error("[오늘의 핫딜] deals.json을 불러오지 못했습니다:", err);
    state.loadFailed = true;
  }
  render();
}

applyConfig();
startCountdown();
bindEvents();
init();
