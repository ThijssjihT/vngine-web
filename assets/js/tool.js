/* Shared helpers for the VNgine JSON generators.
   window.VNTool: small utilities, no framework, no build step. */

window.VNTool = (function () {

  /* --- deep helpers ------------------------------------------------ */

  function isPlainObject(v) {
    return v !== null && typeof v === "object" && !Array.isArray(v);
  }

  function clone(v) {
    return isPlainObject(v) || Array.isArray(v) ? JSON.parse(JSON.stringify(v)) : v;
  }

  /* Mirrors GameEngine.js mergeStyle(): override wins, objects merge deep. */
  function mergeStyle(base, override) {
    var result = {}, key;
    for (key in base) result[key] = base[key];
    for (key in override) {
      if (isPlainObject(result[key]) && isPlainObject(override[key])) {
        result[key] = mergeStyle(result[key], override[key]);
      } else {
        result[key] = override[key];
      }
    }
    return result;
  }

  /* Returns only the parts of `value` that differ from `base`. */
  function diff(base, value) {
    var out = {}, key;
    for (key in value) {
      if (isPlainObject(base[key]) && isPlainObject(value[key])) {
        var sub = diff(base[key], value[key]);
        if (Object.keys(sub).length) out[key] = sub;
      } else if (base[key] !== value[key]) {
        out[key] = value[key];
      }
    }
    return out;
  }

  function get(obj, path) {
    var parts = path.split("."), cur = obj, i;
    for (i = 0; i < parts.length; i++) {
      if (!isPlainObject(cur) && !Array.isArray(cur)) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }

  function set(obj, path, value) {
    var parts = path.split("."), cur = obj, i;
    for (i = 0; i < parts.length - 1; i++) {
      if (!isPlainObject(cur[parts[i]])) cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
    return obj;
  }

  /* --- form binding ------------------------------------------------ */

  /* Binds every [data-key] input in `root` to `state`, calling onChange
     after each edit. data-type="number"|"float"|"string" (default string). */
  function bindForm(root, state, onChange) {
    var inputs = root.querySelectorAll("[data-key]");

    function readInput(el) {
      var t = el.getAttribute("data-type") || "string";
      var v = el.value;
      if (t === "number") { v = parseInt(v, 10); if (isNaN(v)) v = 0; }
      if (t === "float")  { v = parseFloat(v);   if (isNaN(v)) v = 0; }
      return v;
    }

    Array.prototype.forEach.call(inputs, function (el) {
      var handler = function () {
        set(state, el.getAttribute("data-key"), readInput(el));
        syncMirrors(root, state);
        onChange();
      };
      el.addEventListener("input", handler);
      el.addEventListener("change", handler);
    });

    return {
      /* push state back into the form (after loading a file / reset) */
      refresh: function () {
        Array.prototype.forEach.call(inputs, function (el) {
          var v = get(state, el.getAttribute("data-key"));
          if (v === undefined || v === null) return;
          el.value = v;
        });
        syncMirrors(root, state);
      }
    };
  }

  /* Elements with [data-mirror="some.key"] show the live value, and
     [data-pair="some.key"] keeps a colour picker and text input in sync. */
  function syncMirrors(root, state) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-mirror]"), function (el) {
      var v = get(state, el.getAttribute("data-mirror"));
      var fmt = el.getAttribute("data-format");
      if (fmt === "pct") v = Math.round(v * 100) + "%";
      el.textContent = v;
    });
    Array.prototype.forEach.call(root.querySelectorAll("[data-pair]"), function (el) {
      var v = get(state, el.getAttribute("data-pair"));
      if (typeof v === "string" && el.value.toLowerCase() !== v.toLowerCase()) el.value = v;
    });
  }

  /* --- output ------------------------------------------------------ */

  function pretty(obj) { return JSON.stringify(obj, null, 4); }

  function copy(text, button) {
    function done() {
      if (!button) return;
      var old = button.textContent;
      button.textContent = "Copied";
      setTimeout(function () { button.textContent = old; }, 1400);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  }

  function fallback(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  function download(text, filename) {
    var blob = new Blob([text], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  /* --- loading an existing file ------------------------------------ */

  /* Wires a file input and a drop zone to one callback.
     onLoad receives (parsedJson, filename). */
  function wireLoaders(opts) {
    function handleText(text, name) {
      try {
        opts.onLoad(JSON.parse(text), name || "");
      } catch (e) {
        if (opts.onError) opts.onError(e);
        else alert("That is not valid JSON:\n" + e.message);
      }
    }

    if (opts.fileInput) {
      opts.fileInput.addEventListener("change", function () {
        var f = opts.fileInput.files[0];
        if (!f) return;
        var r = new FileReader();
        r.onload = function () { handleText(r.result, f.name); };
        r.readAsText(f);
        opts.fileInput.value = "";
      });
    }

    if (opts.dropZone) {
      var dz = opts.dropZone;
      ["dragenter", "dragover"].forEach(function (ev) {
        dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("over"); });
      });
      ["dragleave", "drop"].forEach(function (ev) {
        dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("over"); });
      });
      dz.addEventListener("drop", function (e) {
        var f = e.dataTransfer.files[0];
        if (!f) return;
        var r = new FileReader();
        r.onload = function () { handleText(r.result, f.name); };
        r.readAsText(f);
      });
    }

    return { handleText: handleText };
  }

  /* --- colour ------------------------------------------------------ */

  function normaliseHex(v) {
    if (typeof v !== "string") return null;
    v = v.trim();
    if (v.charAt(0) !== "#") v = "#" + v;
    if (/^#[0-9a-fA-F]{3}$/.test(v)) {
      v = "#" + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
    }
    return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : null;
  }

  function rgba(hex, alpha) {
    var h = normaliseHex(hex) || "#000000";
    var n = parseInt(h.slice(1), 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha + ")";
  }

  /* --- style ids ---------------------------------------------------- */

  function escHtml(v) {
    return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* Mirrors GameEngine.js loadStyleChain(): a style id containing ".", "/" or
     "\\" is refused before any file is read, and the engine falls back to the
     engine default for that category. That covers every place an id is used:
     a `style` command, `default_styles` in game.json, and every `base` in an
     inheritance chain. Returns one HTML sentence saying what is wrong and what
     to write instead, or null when the id is acceptable. An empty id is not
     this check's business. Shared by the scene, manifest, textbox and choice
     tools, so the four agree. */
  var STYLE_ID_BAD = /[.\/\\]/;

  function styleIdProblem(id) {
    if (typeof id !== "string" || !STYLE_ID_BAD.test(id)) return null;
    var stem = id.replace(/\.json$/i, ""), fix;
    if (stem && !STYLE_ID_BAD.test(stem))
      fix = "Write <code>" + escHtml(stem) + "</code> — the engine adds <code>.json</code> itself.";
    else if (/[\/\\]/.test(id))
      fix = "A style id is a plain file name inside <code>assets/ui/&lt;category&gt;/</code>; " +
            "it cannot be a path.";
    else
      fix = "Rename the file so its name has no dot, and use that name here.";
    return "<code>" + escHtml(id) + "</code> is not a valid style id: the engine refuses any id " +
           "containing <code>.</code>, <code>/</code> or <code>\\</code> and uses the engine " +
           "default for that category instead. " + fix;
  }

  /* --- icon buttons ------------------------------------------------- */
  /* The small buttons on a command, option, asset or step. They go inside an element
     with class "cmd-tools", see tool.css.
     Line icons on a 24 by 24 grid, drawn for these tools. Not Silica's own: those are
     Jolla's, and a browser cannot reach image://theme anyway. */
  var ICONS = {
    up:        "M12 20V5M6 11l6-6 6 6",
    down:      "M12 4v15M6 13l6 6 6-6",
    duplicate: "M9 9h11v11H9zM15 9V4H4v11h5",
    add:       "M12 4v16M4 12h16",
    trash:     "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"
  };

  function iconButton(icon, title, onclick, cls) {
    /* up and down are half as wide, so the pair takes the room of one button */
    var half = icon === "up" || icon === "down" ? "half " : "";
    var b = document.createElement("button");
    b.className = half + (cls || "");
    b.innerHTML = "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"" + ICONS[icon] + "\"/></svg>";
    b.type = "button";
    b.title = title;
    b.setAttribute("aria-label", title);
    b.addEventListener("click", onclick);
    return b;
  }

  return {
    iconButton: iconButton,
    styleIdProblem: styleIdProblem, escHtml: escHtml,
    isPlainObject: isPlainObject, clone: clone, mergeStyle: mergeStyle, diff: diff,
    get: get, set: set, bindForm: bindForm, syncMirrors: syncMirrors,
    pretty: pretty, copy: copy, download: download, wireLoaders: wireLoaders,
    normaliseHex: normaliseHex, rgba: rgba
  };
})();
