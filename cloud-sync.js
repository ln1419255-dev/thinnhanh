/*
 * ThiNhanh Google sign-in + private exam-history sync.
 * Data layout: users/{uid}/examHistory/{sourceKey__recordId}
 * Each Google account can access only its own data (enforced by Firestore rules).
 */
(function () {
  "use strict";

  if (window.__TN_FIREBASE_SYNC_LOADED__) return;
  window.__TN_FIREBASE_SYNC_LOADED__ = true;

  var SOURCES = [
    { key: "thinhanh_math_chapter1_exam_history_v1", subject: "Toán" },
    { key: "thinhanh_heat_exam_history_v2", subject: "Vật lí" },
    { key: "thinhanh_chemistry_exam_history_v1", subject: "Hóa học" },
    { key: "thinnhanh_tin_final1_history", subject: "Tin học · Thi cuối kỳ I" },
    { key: "thinnhanh_tin_new_history", subject: "Tin học · Bộ đề cũ" },
    { key: "thinnhanh_history_exam_results_v1", subject: "Lịch sử" }
  ];
  var WATCHED_KEYS = new Set(SOURCES.map(function (x) { return x.key; }));
  var syncState = {
    auth: null,
    db: null,
    user: null,
    running: false,
    queued: false,
    suppressStorageHook: false,
    lastSummary: null
  };

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "className") node.className = attrs[key];
      else if (key === "text") node.textContent = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) { node.appendChild(child); });
    return node;
  }

  function addStyles() {
    if (document.getElementById("tn-cloud-sync-style")) return;
    var style = document.createElement("style");
    style.id = "tn-cloud-sync-style";
    style.textContent = [
      "#tn-cloud-panel{position:fixed;z-index:10050;top:76px;right:14px;width:min(310px,calc(100vw - 24px));padding:11px 12px;border:1px solid #dce6ef;border-radius:15px;background:rgba(255,255,255,.97);box-shadow:0 9px 28px rgba(22,43,70,.16);color:#193451;font:13px/1.4 system-ui,-apple-system,Segoe UI,sans-serif;backdrop-filter:blur(12px)}",
      "#tn-cloud-panel *{box-sizing:border-box}",
      "#tn-cloud-panel .tn-cloud-head{display:flex;align-items:center;gap:9px;min-width:0}",
      "#tn-cloud-panel .tn-cloud-avatar{width:34px;height:34px;border-radius:50%;object-fit:cover;background:#e6f3f5;flex:0 0 34px;display:grid;place-items:center;font-weight:900;color:#167d78}",
      "#tn-cloud-panel .tn-cloud-user{min-width:0;flex:1}",
      "#tn-cloud-panel .tn-cloud-name{font-weight:850;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      "#tn-cloud-panel .tn-cloud-sub{font-size:10px;color:#718299;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      "#tn-cloud-panel .tn-cloud-status{margin:8px 0 0;color:#62748a;font-size:11px}",
      "#tn-cloud-panel .tn-cloud-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:9px}",
      "#tn-cloud-panel button{border:0;border-radius:9px;padding:8px 10px;font:800 11px system-ui;cursor:pointer}",
      "#tn-cloud-panel button:disabled{opacity:.55;cursor:not-allowed}",
      "#tn-cloud-panel .tn-cloud-primary{background:#167f78;color:#fff}",
      "#tn-cloud-panel .tn-cloud-secondary{background:#edf3f8;color:#29445f}",
      "#tn-cloud-panel .tn-cloud-danger{background:#fff0f0;color:#a83b45}",
      "#tn-cloud-panel .tn-cloud-foot{margin-top:7px;color:#8998aa;font-size:9px}",
      "html[data-theme=dark] #tn-cloud-panel{background:rgba(20,34,52,.97);border-color:#344b62;color:#e4edf8;box-shadow:0 10px 30px rgba(0,0,0,.32)}",
      "html[data-theme=dark] #tn-cloud-panel .tn-cloud-sub,html[data-theme=dark] #tn-cloud-panel .tn-cloud-status{color:#a7b8cb}",
      "html[data-theme=dark] #tn-cloud-panel .tn-cloud-secondary{background:#273b53;color:#e0eafa}",
      "html[data-theme=dark] #tn-cloud-panel .tn-cloud-danger{background:#452a35;color:#ffc6cd}",
      "@media(max-width:600px){#tn-cloud-panel{top:70px;right:8px;width:min(278px,calc(100vw - 16px));padding:9px 10px}#tn-cloud-panel .tn-cloud-status{font-size:10px}}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function buildPanel() {
    addStyles();
    if (document.getElementById("tn-cloud-panel")) return;
    var root = el("section", {
      id: "tn-cloud-panel",
      "aria-label": "Tài khoản Google và đồng bộ điểm"
    });
    var head = el("div", { className: "tn-cloud-head" });
    var avatar = el("div", { className: "tn-cloud-avatar", text: "G" });
    avatar.id = "tn-cloud-avatar";
    var user = el("div", { className: "tn-cloud-user" }, [
      el("div", { id: "tn-cloud-name", className: "tn-cloud-name", text: "ThiNhanh · Tài khoản" }),
      el("div", { id: "tn-cloud-sub", className: "tn-cloud-sub", text: "Đăng nhập để đồng bộ kết quả" })
    ]);
    head.appendChild(avatar);
    head.appendChild(user);
    root.appendChild(head);
    root.appendChild(el("div", {
      id: "tn-cloud-status",
      className: "tn-cloud-status",
      role: "status",
      text: "Đang kiểm tra cấu hình đăng nhập…"
    }));
    var actions = el("div", { className: "tn-cloud-actions" });
    var signIn = el("button", { id: "tn-cloud-signin", className: "tn-cloud-primary", text: "Đăng nhập Google" });
    var sync = el("button", { id: "tn-cloud-sync", className: "tn-cloud-primary", text: "Đồng bộ điểm" });
    var signOut = el("button", { id: "tn-cloud-signout", className: "tn-cloud-danger", text: "Đăng xuất" });
    var help = el("button", { id: "tn-cloud-help", className: "tn-cloud-secondary", text: "Hướng dẫn" });
    actions.appendChild(signIn);
    actions.appendChild(sync);
    actions.appendChild(signOut);
    actions.appendChild(help);
    root.appendChild(actions);
    root.appendChild(el("div", {
      className: "tn-cloud-foot",
      text: "Kết quả được lưu riêng theo tài khoản Google của bạn."
    }));
    document.body.appendChild(root);

    signIn.addEventListener("click", signInGoogle);
    sync.addEventListener("click", function () { syncAll(true); });
    signOut.addEventListener("click", function () {
      if (syncState.auth) syncState.auth.signOut().catch(function (error) {
        setStatus("Không thể đăng xuất: " + friendlyError(error));
      });
    });
    help.addEventListener("click", function () {
      window.open("./HUONG_DAN_FIREBASE.md", "_blank", "noopener");
    });
  }

  function setStatus(message) {
    var node = document.getElementById("tn-cloud-status");
    if (node) node.textContent = message;
  }

  function setVisibleState(user) {
    buildPanel();
    var signIn = document.getElementById("tn-cloud-signin");
    var sync = document.getElementById("tn-cloud-sync");
    var signOut = document.getElementById("tn-cloud-signout");
    var name = document.getElementById("tn-cloud-name");
    var sub = document.getElementById("tn-cloud-sub");
    var avatar = document.getElementById("tn-cloud-avatar");
    if (!user) {
      name.textContent = "ThiNhanh · Chưa đăng nhập";
      sub.textContent = "Đăng nhập Google để dùng nhiều thiết bị";
      avatar.textContent = "G";
      avatar.removeAttribute("src");
      avatar.style.backgroundImage = "";
      signIn.hidden = false;
      sync.hidden = true;
      signOut.hidden = true;
      return;
    }
    name.textContent = user.displayName || "Học sinh";
    sub.textContent = user.email || "Đã đăng nhập Google";
    signIn.hidden = true;
    sync.hidden = false;
    signOut.hidden = false;
    if (user.photoURL) {
      avatar.innerHTML = "";
      avatar.style.backgroundImage = "url('" + String(user.photoURL).replace(/['()\\]/g, "") + "')";
      avatar.style.backgroundSize = "cover";
      avatar.style.backgroundPosition = "center";
    } else {
      avatar.textContent = (user.displayName || "G").trim().charAt(0).toUpperCase();
      avatar.style.backgroundImage = "";
    }
  }

  function friendlyError(error) {
    var code = error && error.code || "";
    if (code === "auth/unauthorized-domain") return "Hãy thêm ln1419255-dev.github.io vào Authorized domains trong Firebase Authentication.";
    if (code === "auth/popup-blocked") return "Trình duyệt đã chặn cửa sổ đăng nhập. Hãy cho phép popup hoặc thử lại.";
    if (code === "auth/popup-closed-by-user") return "Bạn đã đóng cửa sổ đăng nhập.";
    if (code === "permission-denied" || code === "firestore/permission-denied") return "Firestore từ chối quyền. Hãy kiểm tra Security Rules trong hướng dẫn.";
    if (code === "unavailable" || code === "firestore/unavailable") return "Không kết nối được Firestore. Kiểm tra mạng và trạng thái dịch vụ.";
    return (error && error.message) ? error.message : "Đã xảy ra lỗi không xác định.";
  }

  function configIsReady(config) {
    if (!config || typeof config !== "object") return false;
    var required = ["apiKey", "authDomain", "projectId", "appId"];
    return required.every(function (key) {
      var value = config[key];
      return typeof value === "string" && value.trim() &&
        value.indexOf("DAN_") !== 0 && value.indexOf("YOUR_") !== 0;
    });
  }

  function readLocalHistory(key) {
    try {
      var value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (e) {
      return [];
    }
  }

  function recordId(record, index) {
    return String(
      record && (record.id || record.attemptId || record.recordId) ||
      ((record && (record.submittedAt || record.createdAt)) ? String(record.submittedAt || record.createdAt) : "item-" + index)
    );
  }

  function submittedTime(record) {
    var value = record && (record.submittedAt || record.createdAt || record.timestamp || record.date);
    var time = value ? Date.parse(value) : 0;
    return Number.isFinite(time) ? time : 0;
  }

  function stableDocId(sourceKey, id) {
    var raw = sourceKey + "__" + id;
    return encodeURIComponent(raw).replace(/%/g, "_");
  }

  function canonical(value) {
    if (value === null || typeof value !== "object") return JSON.stringify(value);
    if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
    return "{" + Object.keys(value).sort().map(function (key) {
      return JSON.stringify(key) + ":" + canonical(value[key]);
    }).join(",") + "}";
  }

  function safeJsonRecord(record) {
    return JSON.parse(JSON.stringify(record));
  }

  function byteSize(text) {
    return new Blob([text]).size;
  }

  function isExamInProgress() {
    var activeTake = document.querySelector("#view-take.active, .view.active[data-exam-active='true']");
    if (activeTake) return true;
    var body = document.body;
    return !!(body && (body.classList.contains("exam-in-progress") || body.dataset.examActive === "true"));
  }

  function maybeReloadAfterRestore(restoredCount) {
    if (!restoredCount || isExamInProgress()) return;
    try {
      var token = "tn-cloud-restored:" + (syncState.user && syncState.user.uid) + ":" + location.pathname;
      if (sessionStorage.getItem(token)) return;
      sessionStorage.setItem(token, "1");
      setStatus("Đã khôi phục " + restoredCount + " kết quả. Đang tải lại để hiển thị lịch sử…");
      setTimeout(function () { location.reload(); }, 500);
    } catch (e) {}
  }

  async function syncAll(manual) {
    if (!syncState.user || !syncState.db) {
      setStatus("Hãy đăng nhập Google trước khi đồng bộ.");
      return;
    }
    if (syncState.running) {
      syncState.queued = true;
      return;
    }
    syncState.running = true;
    setStatus("Đang đồng bộ lịch sử thi và điểm…");
    var totalLocal = 0, totalCloud = 0, restored = 0, uploaded = 0, skipped = 0;
    var writes = [];
    try {
      var uid = syncState.user.uid;
      var root = syncState.db.collection("users").doc(uid).collection("examHistory");

      for (var i = 0; i < SOURCES.length; i++) {
        var source = SOURCES[i];
        var local = readLocalHistory(source.key);
        totalLocal += local.length;
        var snap = await root.where("sourceKey", "==", source.key).get();
        var cloudById = new Map();
        snap.forEach(function (doc) {
          var data = doc.data() || {};
          if (data.record && data.recordId) cloudById.set(String(data.recordId), data);
        });
        totalCloud += cloudById.size;

        var merged = new Map();
        local.forEach(function (record, index) {
          if (!record || typeof record !== "object") return;
          var id = recordId(record, index);
          merged.set(id, safeJsonRecord(record));
        });

        cloudById.forEach(function (cloudRecord, id) {
          var remote = cloudRecord.record;
          var current = merged.get(id);
          if (!current) {
            merged.set(id, remote);
            restored++;
          } else if (submittedTime(remote) > submittedTime(current)) {
            merged.set(id, remote);
          }
        });

        merged.forEach(function (record, id) {
          var existing = cloudById.get(id);
          var recordText = JSON.stringify(record);
          if (byteSize(recordText) > 850000) {
            skipped++;
            return;
          }
          if (!existing || canonical(existing.record) !== canonical(record)) {
            var docId = stableDocId(source.key, id);
            writes.push({
              ref: root.doc(docId),
              data: {
                sourceKey: source.key,
                recordId: id,
                subject: source.subject,
                record: record,
                submittedAt: new Date(submittedTime(record) || Date.now()).toISOString()
              }
            });
            if (!existing) uploaded++;
          }
        });

        var mergedList = Array.from(merged.values()).sort(function (a, b) {
          return submittedTime(b) - submittedTime(a);
        }).slice(0, 100);

        if (canonical(local) !== canonical(mergedList)) {
          syncState.suppressStorageHook = true;
          localStorage.setItem(source.key, JSON.stringify(mergedList));
          syncState.suppressStorageHook = false;
        }
      }

      for (var b = 0; b < writes.length; b += 400) {
        var batch = syncState.db.batch();
        writes.slice(b, b + 400).forEach(function (item) {
          batch.set(item.ref, item.data, { merge: true });
        });
        await batch.commit();
      }

      syncState.lastSummary = { local: totalLocal, cloud: totalCloud, restored: restored, uploaded: uploaded, skipped: skipped };
      var message = "Đồng bộ xong · " + (totalLocal + restored) + " kết quả trên thiết bị/tài khoản.";
      if (skipped) message += " Bỏ qua " + skipped + " bản ghi quá lớn.";
      setStatus(message);
      maybeReloadAfterRestore(restored);
      if (manual && !restored) setStatus("Đồng bộ xong. Không có kết quả mới cần khôi phục.");
    } catch (error) {
      syncState.suppressStorageHook = false;
      setStatus("Đồng bộ chưa hoàn tất: " + friendlyError(error));
      console.error("[ThiNhanh cloud sync]", error);
    } finally {
      syncState.running = false;
      if (syncState.queued) {
        syncState.queued = false;
        scheduleSync();
      }
    }
  }

  var syncTimer = null;
  function scheduleSync() {
    if (!syncState.user || !syncState.db || syncState.suppressStorageHook) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () { syncAll(false); }, 1400);
  }

  function watchLocalHistoryWrites() {
    try {
      var originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        var result = originalSetItem.call(this, key, value);
        if (this === window.localStorage && WATCHED_KEYS.has(String(key)) &&
            !syncState.suppressStorageHook) {
          scheduleSync();
        }
        return result;
      };
    } catch (e) {
      console.warn("[ThiNhanh] Không thể tự theo dõi thay đổi localStorage.", e);
    }
  }

  async function signInGoogle() {
    if (!syncState.auth) return;
    var button = document.getElementById("tn-cloud-signin");
    if (button) button.disabled = true;
    setStatus("Đang mở cửa sổ đăng nhập Google…");
    var provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      await syncState.auth.signInWithPopup(provider);
    } catch (error) {
      if (error && error.code === "auth/popup-blocked") {
        try {
          await syncState.auth.signInWithRedirect(provider);
          return;
        } catch (redirectError) {
          setStatus("Không mở được đăng nhập: " + friendlyError(redirectError));
        }
      } else {
        setStatus("Đăng nhập chưa thành công: " + friendlyError(error));
      }
    } finally {
      if (button) button.disabled = false;
    }
  }

  async function boot() {
    buildPanel();
    watchLocalHistoryWrites();

    if (!window.firebase || !configIsReady(window.TN_FIREBASE_CONFIG)) {
      setVisibleState(null);
      document.getElementById("tn-cloud-signin").disabled = true;
      setStatus("Chưa cấu hình Firebase. Mở file HUONG_DAN_FIREBASE.md để hoàn tất thiết lập.");
      return;
    }

    try {
      if (!firebase.apps.length) firebase.initializeApp(window.TN_FIREBASE_CONFIG);
      syncState.auth = firebase.auth();
      syncState.db = firebase.firestore();
      syncState.db.settings({ ignoreUndefinedProperties: true });
      await syncState.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);

      var redirectResult = await syncState.auth.getRedirectResult().catch(function (error) {
        setStatus("Đăng nhập chưa thành công: " + friendlyError(error));
        return null;
      });
      if (redirectResult && redirectResult.user) {
        setStatus("Đăng nhập thành công. Đang đồng bộ điểm…");
      }

      syncState.auth.onAuthStateChanged(async function (user) {
        syncState.user = user || null;
        setVisibleState(syncState.user);
        if (user) {
          try {
            var displayName = user.displayName || "";
            if (displayName) localStorage.setItem("thinhanh_candidate_name_v1", displayName);
          } catch (e) {}
          await syncAll(false);
        } else {
          setStatus("Đăng nhập Google để lưu và mở lịch sử thi trên nhiều thiết bị.");
        }
      });

      document.getElementById("tn-cloud-signin").disabled = false;
    } catch (error) {
      setStatus("Không khởi tạo được Firebase: " + friendlyError(error));
      console.error("[ThiNhanh Firebase]", error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }

  window.TNCloudSync = {
    syncNow: function () { return syncAll(true); },
    getUser: function () { return syncState.user; },
    sources: SOURCES.slice()
  };
})();
