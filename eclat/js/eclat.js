/* ═══════════════════════════════════════════════════════════════════════════
   ÉCLAT — skin script
   · 스크롤 시 헤더 그림자
   · 모바일 메뉴 / 검색 레이어 열기·닫기
   · 섹션 등장 애니메이션
   필요 없으면 layout.html 의 <!--@js(/js/eclat.js)--> 를 지우면 됩니다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
    "use strict";

    var doc = document;
    var body = doc.body;

    /* ── 1. 헤더 스크롤 상태 ─────────────────────────────────────────────── */
    var header = doc.querySelector(".hd");
    var lastY = 0;
    function onScroll() {
        var y = window.pageYOffset || doc.documentElement.scrollTop;
        if (header) {
            if (y > 8) header.classList.add("is-stuck");
            else header.classList.remove("is-stuck");
        }
        lastY = y;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ── 2. 레이어 (모바일 메뉴 · 검색) ──────────────────────────────────── */
    var layers = {
        menu: doc.getElementById("layer-menu"),
        search: doc.getElementById("layer-search")
    };
    var openLayer = null;

    function lockScroll(lock) {
        body.style.overflow = lock ? "hidden" : "";
    }

    function show(name) {
        var el = layers[name];
        if (!el) return;
        hideAll();
        el.classList.add("is-open");
        el.setAttribute("aria-hidden", "false");
        openLayer = el;
        lockScroll(true);
        var focusable = el.querySelector("input, button, a");
        if (focusable && name === "search") {
            var input = el.querySelector("#search-input");
            if (input) setTimeout(function () { input.focus(); }, 80);
        }
        var trigger =
            doc.querySelector('[data-open="' + name + '"]');
        if (trigger) trigger.setAttribute("aria-expanded", "true");
    }

    function hideAll() {
        Object.keys(layers).forEach(function (k) {
            var el = layers[k];
            if (!el) return;
            el.classList.remove("is-open");
            el.setAttribute("aria-hidden", "true");
        });
        openLayer = null;
        lockScroll(false);
        doc.querySelectorAll("[data-open]").forEach(function (b) {
            b.setAttribute("aria-expanded", "false");
        });
    }

    doc.addEventListener("click", function (e) {
        var opener = e.target.closest ? e.target.closest("[data-open]") : null;
        if (opener) {
            e.preventDefault();
            var name = opener.getAttribute("data-open");
            if (openLayer === layers[name]) hideAll();
            else show(name);
            return;
        }
        var closer = e.target.closest ? e.target.closest("[data-close]") : null;
        if (closer) {
            e.preventDefault();
            hideAll();
        }
    });

    doc.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && openLayer) hideAll();
    });

    /* ── 3. 섹션 등장 ────────────────────────────────────────────────────── */
    var items = doc.querySelectorAll(".reveal");
    if (items.length) {
        if ("IntersectionObserver" in window) {
            var io = new IntersectionObserver(
                function (entries) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) {
                            entry.target.classList.add("is-in");
                            io.unobserve(entry.target);
                        }
                    });
                },
                { rootMargin: "0px 0px -12% 0px", threshold: 0.06 }
            );
            items.forEach(function (el, i) {
                el.style.transitionDelay = Math.min(i % 4, 3) * 70 + "ms";
                io.observe(el);
            });
        } else {
            items.forEach(function (el) { el.classList.add("is-in"); });
        }
    }
})();

/* ═══════════════════════════════════════════════════════════════════════════
   ÉCLAT — multi page script (2026-12-15)
   · 상품 상세 : 수량 · 합계 · 탭 · 서브컷 전환
   · 장바구니  : 수량 · 삭제 · 선택 · 결제 예정 금액
   · 카페24 실서버에서는 금액을 서버가 계산하므로, 이 스크립트는
     담기 전 수량/합계 표시와 UI 동작만 담당합니다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
    "use strict";

    var doc = document;

    function num(text) {
        return parseInt(String(text || "").replace(/[^0-9]/g, ""), 10) || 0;
    }
    function won(n) {
        return n.toLocaleString("ko-KR") + "원";
    }

    /* ── 1. 수량 스테퍼 (상세 · 장바구니 공통) ───────────────────────────── */
    doc.addEventListener("click", function (e) {
        var btn = e.target.closest ? e.target.closest("[data-qty-step]") : null;
        if (!btn) return;
        var box = btn.closest("[data-qty]");
        if (!box) return;
        var input = box.querySelector("[data-qty-input]");
        if (!input) return;
        e.preventDefault();
        var v = parseInt(input.value, 10) || 1;
        v += parseInt(btn.getAttribute("data-qty-step"), 10) || 0;
        if (v < 1) v = 1;
        if (v > 99) v = 99;
        input.value = v;
        input.dispatchEvent(new Event("change", { bubbles: true }));
    });

    doc.addEventListener("change", function (e) {
        var input = e.target;
        if (!input.matches || !input.matches("[data-qty-input]")) return;
        var v = parseInt(input.value, 10) || 1;
        if (v < 1) v = 1;
        if (v > 99) v = 99;
        input.value = v;
    });

    /* ── 2. 상품 상세 ────────────────────────────────────────────────────── */
    var form = doc.querySelector("[data-form]");
    if (form) {
        var priceEl = doc.querySelector(".pdp__pricing-num");
        var unit = num(priceEl ? priceEl.textContent : 0);
        var totalEl = form.querySelector("[data-total]");
        var qtyInput = form.querySelector("[data-qty-input]");

        function refreshTotal() {
            var q = parseInt(qtyInput && qtyInput.value, 10) || 1;
            if (totalEl) totalEl.textContent = won(unit * q);
        }
        if (unit > 0) {
            if (qtyInput) {
                qtyInput.addEventListener("change", refreshTotal);
                qtyInput.addEventListener("keyup", refreshTotal);
            }
            refreshTotal();
        }

        /* 장바구니 담기 — 카페24 실서버에서는 폼이 그대로 전송됩니다.
           정적 미리보기(action="#")에서는 장바구니 페이지로 이동합니다. */
        form.addEventListener("submit", function (e) {
            var act = form.getAttribute("action") || "";
            if (act === "#" || act === "") {
                e.preventDefault();
                window.location.href = "basket.html";
            }
        });
    }

    /* 서브컷 전환 */
    var stage = doc.querySelector("[data-stage]");
    var thumbs = doc.querySelectorAll(".pdp__thumbs [data-thumb]");
    if (stage && thumbs.length) {
        Array.prototype.forEach.call(thumbs, function (t) {
            t.addEventListener("click", function () {
                Array.prototype.forEach.call(thumbs, function (x) {
                    x.classList.remove("is-active");
                });
                t.classList.add("is-active");
                var src = t.getAttribute("data-thumb");
                if (src) stage.src = src;
            });
        });
    }

    /* 상세 탭 */
    var tabs = doc.querySelectorAll(".pdp__tabs [data-tab]");
    if (tabs.length) {
        Array.prototype.forEach.call(tabs, function (b) {
            b.addEventListener("click", function () {
                Array.prototype.forEach.call(tabs, function (x) {
                    x.classList.remove("is-active");
                    x.setAttribute("aria-selected", "false");
                });
                b.classList.add("is-active");
                b.setAttribute("aria-selected", "true");
                Array.prototype.forEach.call(doc.querySelectorAll(".pdp__panel"), function (p) {
                    p.classList.toggle("is-active", p.getAttribute("data-panel") === b.getAttribute("data-tab"));
                });
            });
        });
    }

    /* ── 3. 장바구니 ─────────────────────────────────────────────────────── */
    var list = doc.querySelector(".bag__list");
    if (list) {
        var sumEl = doc.querySelector("[data-sum]");
        var shipEl = doc.querySelector("[data-ship]");
        var totalEl2 = doc.querySelector(".bag__total [data-total]");
        var countEl = doc.querySelector("[data-count]");
        var shipNote = doc.querySelector("[data-ship-note]");
        var emptyEl = doc.querySelector("[data-empty]");
        var allChk = doc.querySelector("[data-check-all]");
        var cartBadge = doc.querySelector(".cart-count");

        function items() {
            return Array.prototype.slice.call(list.querySelectorAll(".bag__item"));
        }

        function refreshBag() {
            var sum = 0, checked = 0, all = 0;
            items().forEach(function (li) {
                var unitPrice = parseInt(li.getAttribute("data-unit"), 10) || 0;
                var input = li.querySelector("[data-qty-input]");
                var q = parseInt(input && input.value, 10) || 1;
                var pEl = li.querySelector(".bag__price");
                if (pEl) pEl.textContent = won(unitPrice * q);
                all += 1;
                var chk = li.querySelector("[data-check]");
                if (!chk || chk.checked) {
                    sum += unitPrice * q;
                    checked += 1;
                }
            });
            var ship = sum > 0 && sum < 50000 ? 3000 : 0;
            if (sumEl) sumEl.textContent = won(sum);
            if (shipEl) shipEl.textContent = sum === 0 ? "0원" : ship ? won(ship) : "무료";
            if (shipNote) {
                shipNote.textContent = ship
                    ? "5만원 이상 구매 시 무료배송 (" + won(50000 - sum) + " 남았습니다)"
                    : "5만원 이상 구매 시 무료배송";
            }
            if (totalEl2) totalEl2.textContent = won(sum + ship);
            if (countEl) countEl.textContent = all;
            if (emptyEl) emptyEl.hidden = all > 0;
            if (allChk) allChk.checked = all > 0 && checked === all;
            if (cartBadge) cartBadge.textContent = all;
        }

        items().forEach(function (li) {
            var pEl = li.querySelector(".bag__price");
            if (pEl) li.setAttribute("data-unit", num(pEl.textContent));
        });

        doc.addEventListener("click", function (e) {
            var del = e.target.closest ? e.target.closest("[data-del]") : null;
            if (del) {
                e.preventDefault();
                var li = del.closest(".bag__item");
                if (li && li.parentNode) li.parentNode.removeChild(li);
                refreshBag();
                return;
            }
            var removeChecked = e.target.closest ? e.target.closest("[data-remove-checked]") : null;
            if (removeChecked) {
                e.preventDefault();
                items().forEach(function (li) {
                    var chk = li.querySelector("[data-check]");
                    if (!chk || chk.checked) li.parentNode.removeChild(li);
                });
                refreshBag();
            }
        });

        list.addEventListener("change", function (e) {
            if (!e.target.matches || !e.target.matches("[data-check], [data-qty-input]")) return;
            refreshBag();
        });

        if (allChk) {
            allChk.addEventListener("change", function () {
                items().forEach(function (li) {
                    var chk = li.querySelector("[data-check]");
                    if (chk) chk.checked = allChk.checked;
                });
                refreshBag();
            });
        }

        refreshBag();
    }
})();
