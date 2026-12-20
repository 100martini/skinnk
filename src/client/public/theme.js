(function () {
  try {
    var s = localStorage.getItem("skinnk-theme");
    var d = s ? s === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = d ? "dark" : "light";
  } catch (e) {}
})();
