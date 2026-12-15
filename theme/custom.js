/* 探奇 · Scholia —— 进入视口浮现 + 阅读进度，均尊重 prefers-reduced-motion */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* 阅读进度条 */
  var bar = document.createElement("div");
  bar.id = "scholia-progress";
  document.body.appendChild(bar);

  function updateBar() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", updateBar, { passive: true });
  window.addEventListener("resize", updateBar, { passive: true });
  updateBar();

  /* 内容块进入视口时浮现 */
  var SELECTOR =
    "#content h1, #content h2, #content h3, #content p, #content table, #content blockquote, #content pre, #content ul, #content ol";

  var io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -4% 0px" }
    );
  }

  function observe(root) {
    if (reduce.matches || !io) {
      return;
    }
    (root || document).querySelectorAll(SELECTOR).forEach(function (el) {
      if (!el.classList.contains("fade-in")) {
        el.classList.add("fade-in");
        io.observe(el);
      }
    });
  }

  observe(document);

  /* 咖啡赞助卡片：每页正文末尾注入，收款码位置换成一句话 */
  function injectCoffeeCard() {
    var content = document.getElementById("content");
    if (!content || content.querySelector(".buy-coffee")) {
      return;
    }
    var card = document.createElement("div");
    card.className = "buy-coffee";
    var line = document.createElement("span");
    line.className = "coffee-line";
    line.textContent = "buy me a cup of coffee";
    var thanks = document.createElement("span");
    thanks.className = "coffee-thanks";
    thanks.textContent = "thank u  have a nice day";
    card.appendChild(line);
    card.appendChild(thanks);
    content.appendChild(card);
  }
  injectCoffeeCard();

  /* mdBook 翻页为局部替换：监听 #content 子树变化后补挂观察 */
  var content = document.getElementById("content");
  if (content && "MutationObserver" in window) {
    var timer = null;
    var mo = new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        observe(content);
        injectCoffeeCard();
        updateBar();
      }, 80);
    });
    mo.observe(content, { childList: true, subtree: true });
  }

  /* 主题或偏好变化时复位 */
  reduce.addEventListener("change", function () {
    document.querySelectorAll(".fade-in").forEach(function (el) {
      el.classList.add("is-visible");
      if (io) io.unobserve(el);
    });
  });
})();
