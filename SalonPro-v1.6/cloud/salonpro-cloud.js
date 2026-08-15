/* ============================================================
   SalonPro — Cloud module (Tier 2)
   Optional. Add this ONE line just before </body> in SalonPro.html
   when you host it with cloud sync:

       <script src="salonpro-cloud.js"></script>

   It loads the Supabase client from a CDN and implements the
   window.SalonProCloud interface that SalonPro.html calls into.
   The main app stays 100% standalone if this file is absent.

   Setup steps are in SETUP-CLOUD.md.
   ============================================================ */
(function () {
  "use strict";
  var CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
  var sb = null, pushTimer = null, subscribed = false;

  function bridge()   { return window.SalonPro || {}; }
  function cfg()      { var s = bridge().settings ? bridge().settings() : {}; return (s && s.cloud) || {}; }
  function isPublic() { return location.hash.slice(1) === "book"; }

  function loadLib() {
    return new Promise(function (res, rej) {
      if (window.supabase) return res();
      var s = document.createElement("script");
      s.src = CDN; s.onload = function(){ res(); }; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  function client() {
    return loadLib().then(function () {
      var c = cfg();
      if (!sb && c.url && c.key) sb = window.supabase.createClient(c.url, c.key);
      return sb;
    });
  }

  /* ---- connection test (used by the "Test connection" button) ---- */
  function init() {
    return client().then(function (c) {
      if (!c) return false;
      return c.from("booking_config").select("salon_id").limit(1).then(function (r) {
        return !r.error || r.error.code === "PGRST116"; // reachable (even if empty)
      });
    }).catch(function(){ return false; });
  }

  /* ---- staff login overlay (email + password) ---- */
  function ensureAuth() {
    return client().then(function (c) {
      if (!c) return null;
      return c.auth.getSession().then(function (r) {
        if (r.data && r.data.session) return r.data.session;
        return promptLogin(c);
      });
    });
  }
  function promptLogin(c) {
    return new Promise(function (resolve) {
      var ov = document.createElement("div");
      ov.style.cssText = "position:fixed;inset:0;background:rgba(15,17,30,.6);display:flex;align-items:center;justify-content:center;z-index:9999";
      ov.innerHTML =
        '<div style="background:#fff;color:#1c2030;border-radius:14px;padding:24px;width:320px;font-family:sans-serif">' +
        '<h3 style="margin:0 0 12px">Staff sign in</h3>' +
        '<input id="_spEmail" placeholder="Email" style="width:100%;padding:10px;margin-bottom:8px;border:1px solid #ddd;border-radius:8px">' +
        '<input id="_spPass" type="password" placeholder="Password" style="width:100%;padding:10px;margin-bottom:12px;border:1px solid #ddd;border-radius:8px">' +
        '<button id="_spGo" style="width:100%;padding:10px;background:#7c5cff;color:#fff;border:none;border-radius:8px;font-weight:600">Sign in</button>' +
        '<div id="_spErr" style="color:#e5484d;font-size:12px;margin-top:8px"></div></div>';
      document.body.appendChild(ov);
      ov.querySelector("#_spGo").onclick = function () {
        var email = ov.querySelector("#_spEmail").value.trim();
        var pass  = ov.querySelector("#_spPass").value;
        c.auth.signInWithPassword({ email: email, password: pass }).then(function (r) {
          if (r.error) { ov.querySelector("#_spErr").textContent = r.error.message; return; }
          document.body.removeChild(ov); resolve(r.data.session);
        });
      };
    });
  }

  /* ---- admin: pull / push full state ---- */
  function pull() {
    return client().then(function (c) {
      if (!c) return;
      return c.from("salon_state").select("state").eq("id", cfg().salonId).maybeSingle()
        .then(function (r) { if (r.data && r.data.state) bridge().applyState(r.data.state); });
    });
  }
  function onSave(DB) {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function () { push(DB); }, 1200); // debounce writes
  }
  function push(DB) {
    return client().then(function (c) {
      return c.from("salon_state").upsert({ id: cfg().salonId, state: DB, updated_at: new Date().toISOString() })
        .then(function () { return publishBookingConfig(DB); });
    }).catch(function(){});
  }
  function publishBookingConfig(DB) {
    var s = DB.settings;
    var row = {
      salon_id: cfg().salonId,
      config: {
        salonName: s.salonName, logo: s.logo, intro: s.bookingIntro, hours: s.hours,
        slot: s.bookingSlotMinutes, currency: s.currency, currencySymbol: s.currencySymbol,
        taxRate: s.taxRate, taxLabel: s.taxLabel, bookingEnabled: s.bookingEnabled,
        depositEnabled: s.depositEnabled, depositPct: s.depositPct, payLink: s.payLink,
        services: (DB.services || []).map(function (x) { return { id:x.id, name:x.name, category:x.category, duration:x.duration, price:x.price }; }),
        staff:    (DB.staff || []).map(function (x)   { return { id:x.id, name:(x.name||"").split(" ")[0], role:x.role }; })
      },
      updated_at: new Date().toISOString()
    };
    return client().then(function (c) { if (!c) return; return c.from("booking_config").upsert(row); });
  }

  /* ---- admin boot: auth, pull, live-sync, watch for requests ---- */
  function onBoot() {
    if (isPublic()) return Promise.resolve();
    return ensureAuth().then(function (session) {
      if (!session || !sb) return;
      return pull().then(function () {
        if (!subscribed) {
          subscribed = true;
          sb.channel("state_" + cfg().salonId)
            .on("postgres_changes",
              { event: "*", schema: "public", table: "salon_state", filter: "id=eq." + cfg().salonId },
              function (payload) { if (payload.new && payload.new.state) bridge().applyState(payload.new.state); })
            .subscribe();
          setInterval(pollRequests, 60000);
          pollRequests();
        }
      });
    }).catch(function(){});
  }
  function pollRequests() {
    fetchRequests().then(function (rows) {
      if (bridge().setRequests) bridge().setRequests(rows);
      if (rows && rows.length) bridge().toast(rows.length + " online booking request(s)", "ok");
    }).catch(function(){});
    fetchReviews().then(function (rows) { if (bridge().setReviews) bridge().setReviews(rows); }).catch(function(){});
  }
  function fetchReviews() {
    return client().then(function (c) {
      if (!c) return [];
      return c.from("reviews").select("*").eq("salon_id", cfg().salonId).order("created_at", { ascending: false })
        .then(function (r) { return (r.data || []).map(function (x) { return { id: x.id, name: x.name, rating: x.rating, text: x.text, date: (x.created_at || "").slice(0, 10) }; }); });
    });
  }
  function submitReview(payload) {
    return client().then(function (c) {
      if (!c) throw new Error("not configured");
      return c.from("reviews").insert({ salon_id: cfg().salonId, name: payload.name, rating: payload.rating, text: payload.text || "", created_at: new Date().toISOString() })
        .then(function (r) { if (r.error) throw r.error; return true; });
    });
  }
  function fetchRequests() {
    return client().then(function (c) {
      if (!c) return [];
      return c.from("booking_requests").select("*").eq("salon_id", cfg().salonId).eq("status", "pending")
        .order("created_at", { ascending: true }).then(function (r) { return r.data || []; });
    });
  }
  function updateRequest(id, status) {
    return client().then(function (c) {
      if (!c) return null;
      return c.from("booking_requests").update({ status: status }).eq("id", id);
    }).catch(function(){});
  }
  function acceptRequest(id) { return updateRequest(id, "accepted"); }

  /* ---- public booking page ---- */
  function fetchBookingConfig() {
    return client().then(function (c) {
      if (!c) return null;
      return c.from("booking_config").select("config").eq("salon_id", cfg().salonId).maybeSingle()
        .then(function (r) { return r.data ? r.data.config : null; });
    });
  }
  function submitBooking(payload) {
    return client().then(function (c) {
      if (!c) throw new Error("not configured");
      return c.from("booking_requests").insert({
        salon_id: cfg().salonId, payload: payload, status: "pending", created_at: new Date().toISOString()
      }).then(function (r) { if (r.error) throw r.error; return true; });
    });
  }

  window.SalonProCloud = {
    init: init, onSave: onSave, onBoot: onBoot,
    fetchBookingConfig: fetchBookingConfig, submitBooking: submitBooking,
    fetchRequests: fetchRequests, acceptRequest: acceptRequest, updateRequest: updateRequest, publishBookingConfig: publishBookingConfig,
    submitReview: submitReview, fetchReviews: fetchReviews
  };
})();
