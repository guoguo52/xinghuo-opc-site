/* OpenDesign 设计台：预览 / 尝试内嵌 / 领导演示 */
(function () {
  "use strict";
  var OPEN_URL = "https://apps.open-design.ai/explore#tokens";
  var frame = document.querySelector("[data-design-frame]");
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-design-tab]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-design-panel]"));

  function activate(name) {
    tabs.forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-design-tab") === name); });
    panels.forEach(function (p) { p.hidden = p.getAttribute("data-design-panel") !== name; });
    if (name === "embed" && frame && frame.getAttribute("src") !== OPEN_URL) {
      frame.setAttribute("src", OPEN_URL);
    }
  }
  tabs.forEach(function (b) {
    b.addEventListener("click", function () { activate(b.getAttribute("data-design-tab")); });
  });

  var demo = document.querySelector("[data-design-demo-overlay]");
  function openDemo() {
    if (!demo) return;
    demo.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeDemo() {
    if (!demo) return;
    demo.classList.remove("open");
    document.body.style.overflow = "";
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-design-demo]"), function (b) {
    b.addEventListener("click", openDemo);
  });
  if (demo) {
    var closeBtn = demo.querySelector("[data-design-demo-close]");
    if (closeBtn) closeBtn.addEventListener("click", closeDemo);
    demo.addEventListener("click", function (e) { if (e.target === demo) closeDemo(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDemo(); });
  }
})();
