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
