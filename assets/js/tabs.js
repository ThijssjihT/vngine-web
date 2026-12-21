/* Tabs for wiki pages: switches between panels inside any element marked
   data-tabs. Markup: a role="tablist" with role="tab" buttons, each pointing
   at its panel through aria-controls. The tab with aria-selected="true" in the
   HTML is the one shown on load. Without JavaScript every panel stays visible.
   Keyboard: Left/Right (and Home/End) move between tabs, as in the WAI-ARIA tabs pattern. */

(function () {
  function setupTabs(root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    if (tabs.length === 0) return;

    function panelFor(tab) {
      return document.getElementById(tab.getAttribute("aria-controls"));
    }

    function select(tab, moveFocus) {
      tabs.forEach(function (other) {
        var isSelected = other === tab;
        other.setAttribute("aria-selected", isSelected ? "true" : "false");
        // only the selected tab is in the Tab-key order; arrows reach the others
        other.tabIndex = isSelected ? 0 : -1;
        var panel = panelFor(other);
        if (panel !== null) panel.hidden = !isSelected;
      });
      if (moveFocus) tab.focus();
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        select(tab, false);
      });
      tab.addEventListener("keydown", function (event) {
        var target;
        if (event.key === "ArrowRight") target = tabs[(index + 1) % tabs.length];
        else if (event.key === "ArrowLeft") target = tabs[(index - 1 + tabs.length) % tabs.length];
        else if (event.key === "Home") target = tabs[0];
        else if (event.key === "End") target = tabs[tabs.length - 1];
        if (target === undefined) return;
        event.preventDefault();
        select(target, true);
      });
    });

    var initial = tabs.filter(function (tab) {
      return tab.getAttribute("aria-selected") === "true";
    })[0];
    select(initial !== undefined ? initial : tabs[0], false);
    // the tab bar is only shown once it works (see .tabs.is-ready in site.css)
    root.classList.add("is-ready");
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-tabs]"), setupTabs);
})();
