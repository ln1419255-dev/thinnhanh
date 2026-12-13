/* ThiNhanh Google login — Supabase Auth */
(function () {
  "use strict";
  if (window.__TN_AUTH_WIDGET_LOADED__) return;
  window.__TN_AUTH_WIDGET_LOADED__ = true;

  var SUPABASE_URL = "https://kmlfgbwgpniasgwgynex.supabase.co";
  var SUPABASE_ANON_KEY = "sb_publishable_i3PQovvwpK_hVeSyZ6JaNw_8F3n0J_B";
  var SDK_URL = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

  function addStyles() {
    if (document.getElementById("tn-auth-style")) return;
    var style = document.createElement("style");
    style.id = "tn-auth-style";
    style.textContent = [
      "#tn-auth-widget{position:relative;display:flex;justify-content:flex-end;align-items:center;width:min(1240px,calc(100% - 32px));margin:10px auto 0;z-index:9;font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#172b45}",
      "#tn-auth-widget *{box-sizing:border-box}",
      "#tn-auth-widget .tn-auth-trigger{display:flex;align-items:center;gap:8px;min-height:36px;padding:6px 11px;border:1px solid #dce5ef;border-radius:999px;background:#fff;color:#173653;font-size:12px;font-weight:700;box-shadow:0 2px 9px rgba(20,45,73,.10);cursor:pointer;transition:transform .15s,box-shadow .15s}",
      "#tn-auth-widget .tn-auth-trigger:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(20,45,73,.18)}",
      "#tn-auth-widget .tn-auth-g{display:inline-grid;place-items:center;width:23px;height:23px;border-radius:50%;background:#f4f7fb;color:#4285f4;font-size:17px;font-weight:800}",
      "#tn-auth-widget .tn-auth-avatar{width:25px;height:25px;border-radius:50%;object-fit:cover;background:#eaf0f7}",
      "#tn-auth-widget .tn-auth-menu{position:absolute;top:50px;right:0;width:min(290px,calc(100vw - 24px));padding:14px;border:1px solid #e1e8f0;border-radius:15px;background:#fff;box-shadow:0 12px 35px rgba(20,45,73,.2)}",
      "#tn-auth-widget .tn-auth-menu[hidden]{display:none}",
      "#tn-auth-widget .tn-auth-name{font-size:14px;font-weight:800;overflow-wrap:anywhere}",
      "#tn-auth-widget .tn-auth-email{margin-top:4px;color:#687b91;font-size:12px;overflow-wrap:anywhere}",
      "#tn-auth-widget .tn-auth-divider{height:1px;margin:12px 0;background:#e8edf3}",
      "#tn-auth-widget .tn-auth-logout{width:100%;padding:10px 12px;border:0;border-radius:9px;background:#f2f5f9;color:#263d56;font-size:13px;font-weight:700;cursor:pointer}",
      "#tn-auth-widget .tn-auth-logout:hover{background:#e8eef5}",
      "#tn-auth-widget .tn-auth-trigger:disabled{opacity:.65;cursor:wait}",
      "@media(max-width:600px){#tn-auth-widget{width:calc(100% - 20px);margin:8px auto 0}#tn-auth-widget .tn-auth-trigger{min-height:34px;padding:5px 8px;font-size:11px}#tn-auth-widget .tn-auth-menu{top:42px}}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function showError(message) {
    window.alert("ThiNhanh chưa đăng nhập được.\n" + message);
  }

  function init() {
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      showError("Không tải được thư viện đăng nhập. Hãy kiểm tra kết nối Internet rồi tải lại trang.");
      return;
    }

    var client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    addStyles();

    var host = document.createElement("div");
    host.id = "tn-auth-widget";
    host.innerHTML =
      '<button class="tn-auth-trigger" id="tn-auth-trigger" type="button" aria-haspopup="true" aria-expanded="false">' +
        '<span class="tn-auth-g" aria-hidden="true">G</span><span id="tn-auth-label">Đăng nhập Google</span>' +
      '</button>' +
      '<div class="tn-auth-menu" id="tn-auth-menu" hidden>' +
        '<div class="tn-auth-name" id="tn-auth-name">Tài khoản ThiNhanh</div>' +
        '<div class="tn-auth-email" id="tn-auth-email"></div>' +
        '<div class="tn-auth-divider"></div>' +
        '<button class="tn-auth-logout" id="tn-auth-logout" type="button">Đăng xuất</button>' +
      '</div>';
    var topBar = document.querySelector("header.topbar");
    if (topBar && topBar.parentNode) {
      topBar.parentNode.insertBefore(host, topBar.nextSibling);
    } else {
      document.body.appendChild(host);
    }

    var trigger = document.getElementById("tn-auth-trigger");
    var label = document.getElementById("tn-auth-label");
    var menu = document.getElementById("tn-auth-menu");
    var nameNode = document.getElementById("tn-auth-name");
    var emailNode = document.getElementById("tn-auth-email");
    var logout = document.getElementById("tn-auth-logout");
    var currentUser = null;
    var busy = false;

    function setMenu(open) {
      menu.hidden = !open;
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function renderUser(user) {
      currentUser = user || null;
      if (!currentUser) {
        trigger.innerHTML = '<span class="tn-auth-g" aria-hidden="true">G</span><span id="tn-auth-label">Đăng nhập Google</span>';
        label = document.getElementById("tn-auth-label");
        nameNode.textContent = "Tài khoản ThiNhanh";
        emailNode.textContent = "";
        setMenu(false);
        return;
      }

      var meta = currentUser.user_metadata || {};
      var displayName = meta.full_name || meta.name || (currentUser.email || "Tài khoản ThiNhanh").split("@")[0];
      var avatar = meta.avatar_url || meta.picture || "";
      trigger.innerHTML = (avatar ? '<img class="tn-auth-avatar" alt="" referrerpolicy="no-referrer">' : '<span class="tn-auth-g" aria-hidden="true">✓</span>') +
        '<span id="tn-auth-label"></span><span aria-hidden="true">▾</span>';
      label = document.getElementById("tn-auth-label");
      label.textContent = displayName.length > 20 ? displayName.slice(0, 18) + "…" : displayName;
      if (avatar) {
        var img = trigger.querySelector("img");
        img.src = avatar;
      }
      nameNode.textContent = displayName;
      emailNode.textContent = currentUser.email || "";
    }

    trigger.addEventListener("click", async function () {
      if (busy) return;
      if (currentUser) {
        setMenu(menu.hidden);
        return;
      }

      busy = true;
      trigger.disabled = true;
      label.textContent = "Đang mở Google...";
      try {
        var redirectTo = window.location.origin + window.location.pathname + window.location.search;
        var result = await client.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: redirectTo }
        });
        if (result.error) throw result.error;
      } catch (error) {
        renderUser(currentUser);
        showError(error && error.message ? error.message : String(error));
      } finally {
        busy = false;
        trigger.disabled = false;
      }
    });

    logout.addEventListener("click", async function () {
      logout.disabled = true;
      try {
        var result = await client.auth.signOut();
        if (result.error) throw result.error;
        renderUser(null);
      } catch (error) {
        showError(error && error.message ? error.message : String(error));
      } finally {
        logout.disabled = false;
      }
    });

    document.addEventListener("click", function (event) {
      if (!host.contains(event.target)) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });

    client.auth.onAuthStateChange(function (_event, session) {
      renderUser(session && session.user ? session.user : null);
    });
    client.auth.getSession().then(function (result) {
      if (!result.error) renderUser(result.data.session && result.data.session.user ? result.data.session.user : null);
    }).catch(function (error) {
      console.error("ThiNhanh auth session:", error);
    });
  }

  function loadSdk() {
    var script = document.createElement("script");
    script.src = SDK_URL;
    script.async = true;
    script.onload = init;
    script.onerror = function () {
      showError("Không tải được thư viện Supabase từ CDN.");
    };
    document.head.appendChild(script);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadSdk, { once: true });
  } else {
    loadSdk();
  }
})();