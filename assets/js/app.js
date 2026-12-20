/* Stranger Talk: a serverless random-stranger chat.
   Matching and messages travel over a public MQTT-over-WebSocket broker.
   The two strangers agree on an AES-GCM key (ECDH P-256), so the broker only sees ciphertext. */
(function () {
  "use strict";

  var CFG = window.SC_CONFIG;
  var NS = CFG.namespace;
  var $ = function (id) { return document.getElementById(id); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
  var rand = function (n) {
    var a = new Uint8Array(n); crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  };

  /* ---------- text ---------- */
  var I18N = {
    en: {
      home_title: "Say hi to someone new.", home_lead: "Anonymous text chat. No signup, no app.", online_now: "strangers online now", start: "Start chatting",
      zero_history: "Zero history", p1: "No signup, no profile", p2: "Chats are temporary", p3: "Nothing is saved on a server",
      fine: "Messages are end-to-end encrypted between the two of you. You must be 18 or older to use this site.",
      gate_title: "Before you start", r_age_t: "Age 18", r_age: "You must be 18 or older. If you are younger, please leave.",
      r_resp_t: "Respect", r_resp: "No harassment, threats, bullying or hate.", r_clean_t: "Clean", r_clean: "No sexual content. Do not send or ask for it.",
      r_priv_t: "Private", r_priv: "No phone numbers, links or social media.", r_ads_t: "No ads", r_ads: "No promoting, selling or scams. Nothing illegal.",
      r_rep_t: "Report", r_rep: "Report rule breakers from the chat menu.", who: "Who do you want to meet?", worldwide: "Worldwide", only_bd: "Only Bangladesh",
      match_int: "Match by interests", add: "Add", edit: "Edit", it_none: "Meet people who like what you like", it_n: "{n} selected",
      agree: "I am 18 or older and agree to the rules,", bd_only_err: "Only Bangladesh needs a Bangladesh time zone on this device. Choose Worldwide instead.",
      online: "online", end_chat: "End chat", cancel_search: "Cancel search", report: "Report stranger", block: "Block stranger", dark: "Dark mode",
      sound_on: "Sound: on", sound_off: "Sound: off", typing: "Stranger is typing", next: "Next", type_msg: "Type a message",
      report_t: "Report and next", report_d: "Pick a reason. The chat ends, the stranger is blocked on this phone, and we find you someone new.",
      rp_spam: "Spam, ads or selling", rp_bot: "Bot or AI", rp_abuse: "Abuse or harassment", rp_under: "Underage or unsafe", cancel: "Cancel",
      block_t: "Block this stranger?", block_d: "The chat will end and you will not be matched with them again on this phone.", block_b: "Block",
      leave_t: "Leave this chat?", leave_d: "The other person will see that you left.", stay: "Stay", leave: "Leave chat",
      it_lead: "Pick up to 8. We look for someone who shares them. If nobody does within a few seconds, you meet anyone.", turn_off: "Turn off", use_int: "Use these interests",
      connecting: "Connecting...", looking: "Looking for a stranger...", connected: "Connected to a stranger", left_st: "Stranger left",
      sys_found: "You are connected. Say hi! Messages are end-to-end encrypted.", sys_left: "The stranger left the chat.", sys_lost: "The stranger disconnected.",
      sys_you_left: "You left the chat.", net_lost: "Connection lost. Reconnecting...", no_broker: "Cannot reach the chat network. Check your internet and reload.",
      warn_priv: "Please do not share phone numbers, links or social media.", reported: "Thanks. The stranger is blocked.", blocked: "Stranger blocked.",
      slow: "Slow down a little."
    },
    bn: {
      home_title: "নতুন কারো সাথে হাই বলুন।", home_lead: "নাম পরিচয় ছাড়া টেক্সট চ্যাট। সাইন আপ বা অ্যাপ লাগবে না।", online_now: "জন অচেনা এখন অনলাইনে", start: "চ্যাট শুরু করুন",
      zero_history: "কোনো হিস্ট্রি নেই", p1: "সাইন আপ নেই, প্রোফাইল নেই", p2: "চ্যাট সাময়িক", p3: "কোনো সার্ভারে কিছু জমা থাকে না",
      fine: "আপনাদের দুজনের মেসেজ এন্ড-টু-এন্ড এনক্রিপ্টেড। এই সাইট ব্যবহার করতে আপনার বয়স ১৮ বা তার বেশি হতে হবে।",
      gate_title: "শুরু করার আগে", r_age_t: "বয়স ১৮", r_age: "আপনার বয়স ১৮ বা তার বেশি হতে হবে। কম হলে দয়া করে চলে যান।",
      r_resp_t: "সম্মান", r_resp: "হয়রানি, হুমকি, বুলিং বা ঘৃণা নয়।", r_clean_t: "পরিচ্ছন্ন", r_clean: "যৌন বিষয়বস্তু নয়। পাঠাবেন না, চাইবেন না।",
      r_priv_t: "গোপনীয়তা", r_priv: "ফোন নম্বর, লিংক বা সোশ্যাল মিডিয়া নয়।", r_ads_t: "বিজ্ঞাপন নয়", r_ads: "প্রচার, বিক্রি বা প্রতারণা নয়। বেআইনি কিছু নয়।",
      r_rep_t: "রিপোর্ট", r_rep: "নিয়ম ভাঙলে চ্যাট মেনু থেকে রিপোর্ট করুন।", who: "কার সাথে কথা বলতে চান?", worldwide: "সারা বিশ্ব", only_bd: "শুধু বাংলাদেশ",
      match_int: "আগ্রহ অনুযায়ী ম্যাচ", add: "যোগ করুন", edit: "বদলান", it_none: "আপনার মতো পছন্দের মানুষের সাথে দেখা হবে", it_n: "{n}টি বাছাই করা",
      agree: "আমার বয়স ১৮ বা তার বেশি এবং আমি নিয়মগুলো মানছি,", bd_only_err: "শুধু বাংলাদেশের জন্য এই ডিভাইসে বাংলাদেশের টাইম জোন লাগবে। সারা বিশ্ব বেছে নিন।",
      online: "অনলাইন", end_chat: "চ্যাট শেষ করুন", cancel_search: "খোঁজা বাতিল", report: "রিপোর্ট করুন", block: "ব্লক করুন", dark: "ডার্ক মোড",
      sound_on: "সাউন্ড: চালু", sound_off: "সাউন্ড: বন্ধ", typing: "অচেনা টাইপ করছে", next: "পরবর্তী", type_msg: "মেসেজ লিখুন",
      report_t: "রিপোর্ট করে পরবর্তী", report_d: "একটি কারণ বাছুন। চ্যাট শেষ হবে, এই ফোনে তাকে ব্লক করা হবে এবং নতুন কাউকে খোঁজা হবে।",
      rp_spam: "স্প্যাম, বিজ্ঞাপন বা বিক্রি", rp_bot: "বট বা এআই", rp_abuse: "গালিগালাজ বা হয়রানি", rp_under: "অপ্রাপ্তবয়স্ক বা অনিরাপদ", cancel: "বাতিল",
      block_t: "একে ব্লক করবেন?", block_d: "চ্যাট শেষ হবে এবং এই ফোনে আর কখনো তার সাথে ম্যাচ হবে না।", block_b: "ব্লক",
      leave_t: "চ্যাট ছেড়ে যাবেন?", leave_d: "অন্য ব্যক্তি দেখতে পাবে আপনি চলে গেছেন।", stay: "থাকুন", leave: "চ্যাট ছাড়ুন",
      it_lead: "সর্বোচ্চ ৮টি বাছুন। যাদের সাথে মিল আছে তাদের খোঁজা হবে। কয়েক সেকেন্ডে কেউ না পেলে যে কারো সাথে দেখা হবে।", turn_off: "বন্ধ করুন", use_int: "এগুলো ব্যবহার করুন",
      connecting: "কানেক্ট হচ্ছে...", looking: "অচেনা কাউকে খোঁজা হচ্ছে...", connected: "একজনের সাথে কানেক্টেড", left_st: "অচেনা চলে গেছে",
      sys_found: "কানেক্টেড! হাই বলুন। মেসেজ এন্ড-টু-এন্ড এনক্রিপ্টেড।", sys_left: "অচেনা চ্যাট ছেড়ে চলে গেছে।", sys_lost: "অচেনার কানেকশন বিচ্ছিন্ন হয়েছে।",
      sys_you_left: "আপনি চ্যাট ছেড়ে এসেছেন।", net_lost: "কানেকশন নেই। আবার চেষ্টা চলছে...", no_broker: "চ্যাট নেটওয়ার্কে পৌঁছানো যাচ্ছে না। ইন্টারনেট দেখে রিলোড করুন।",
      warn_priv: "দয়া করে ফোন নম্বর, লিংক বা সোশ্যাল মিডিয়া শেয়ার করবেন না।", reported: "ধন্যবাদ। তাকে ব্লক করা হয়েছে।", blocked: "ব্লক করা হয়েছে।",
      slow: "একটু ধীরে পাঠান।"
    }
  };
  var lang = store.get("sc_lang", /^bn/i.test(navigator.language || "") ? "bn" : "en");
  var t = function (k, v) {
    var s = (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
    if (v) for (var x in v) s = s.replace("{" + x + "}", v[x]);
    return s;
  };
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) { el.placeholder = t(el.getAttribute("data-i18n-ph")); });
    document.querySelectorAll("[data-site-name]").forEach(function (el) { el.textContent = CFG.siteName; });
    $("lang-btn").textContent = lang === "bn" ? "English" : "বাংলা";
    renderInterestSummary(); renderSound(); renderStatus(); renderEndLabel();
  }

  /* ---------- ui helpers ---------- */
  var screens = ["home", "gate", "chat"];
  function show(name) { screens.forEach(function (s) { $("screen-" + s).hidden = s !== name; }); window.scrollTo(0, 0); }
  var toastT = 0;
  function toast(msg) { var el = $("toast"); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 3200); }
  function setTheme(v) { document.documentElement.setAttribute("data-theme", v); store.set("sc_theme", v); }
  document.querySelectorAll(".theme-btn").forEach(function (b) {
    b.addEventListener("click", function () { setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"); });
  });
  document.querySelectorAll("dialog [data-close]").forEach(function (b) { b.addEventListener("click", function () { b.closest("dialog").close(); }); });
  $("lang-btn").addEventListener("click", function () { lang = lang === "bn" ? "en" : "bn"; store.set("sc_lang", lang); applyLang(); });

  var soundOn = store.get("sc_sound", true);
  function renderSound() { $("sound-l").textContent = t(soundOn ? "sound_on" : "sound_off"); }
  $("sound-btn").addEventListener("click", function () { soundOn = !soundOn; store.set("sc_sound", soundOn); renderSound(); });
  var actx = null;
  function beep() {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = 740; g.gain.value = 0.05; o.connect(g); g.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + 0.12);
    } catch (e) { /* no audio */ }
  }

  /* ---------- identity, filters ---------- */
  var did = store.get("sc_did", null);
  if (!did) { did = rand(8); store.set("sc_did", did); }
  var sid = rand(6);
  var blocked = store.get("sc_blocked", []);
  var tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { /* old browser */ }
  var isBD = tz === "Asia/Dhaka" || tz === "Asia/Dacca";
  var scope = store.get("sc_scope", "all");
  var interests = store.get("sc_it", []);

  var INTERESTS = ["Cricket", "Football", "Movies", "Music", "Gaming", "Anime", "Books", "Poetry", "Coding", "Study", "Cooking", "Travel", "Photography",
    "Art", "Fitness", "Tech", "Business", "Religion", "Memes", "Late night talks", "Career", "Fashion", "Nature", "Science"];

  /* ---------- crypto ---------- */
  var subtle = crypto.subtle;
  var b64 = function (buf) { var s = ""; new Uint8Array(buf).forEach(function (b) { s += String.fromCharCode(b); }); return btoa(s); };
  var unb64 = function (s) { var r = atob(s), a = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; };
  function newKeyPair() {
    return subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveKey"]).then(function (kp) {
      return subtle.exportKey("jwk", kp.publicKey).then(function (jwk) { return { priv: kp.privateKey, pub: jwk }; });
    });
  }
  function deriveKey(priv, peerJwk) {
    return subtle.importKey("jwk", peerJwk, { name: "ECDH", namedCurve: "P-256" }, false, []).then(function (pk) {
      return subtle.deriveKey({ name: "ECDH", public: pk }, priv, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    });
  }
  function encrypt(key, obj) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return subtle.encrypt({ name: "AES-GCM", iv: iv }, key, new TextEncoder().encode(JSON.stringify(obj))).then(function (ct) {
      return { f: sid, i: b64(iv), c: b64(ct) };
    });
  }
  function decrypt(key, m) {
    return subtle.decrypt({ name: "AES-GCM", iv: unb64(m.i) }, key, unb64(m.c)).then(function (pt) { return JSON.parse(new TextDecoder().decode(pt)); });
  }

  /* ---------- network ---------- */
  var client = null, connected = false, everConnected = false, brokerIdx = 0, failStreak = 0;
  var topicU = NS + "/u/" + sid, topicP = NS + "/p", topicL = NS + "/lobby";
  var seenPresence = {};

  function pub(topic, obj) { if (client && connected) client.publish(topic, JSON.stringify(obj), { qos: 0 }); }
  function sub(topic) { if (client && connected) client.subscribe(topic, { qos: 0 }); }
  function unsub(topic) { if (client && connected) client.unsubscribe(topic); }

  function connect() {
    var url = CFG.brokers[brokerIdx % CFG.brokers.length];
    var c = mqtt.connect(url, { clientId: "sc_" + sid, clean: true, connectTimeout: 7000, reconnectPeriod: 0, keepalive: 30 });
    client = c;
    var failed = false;
    function fail() {
      if (failed || client !== c) return; failed = true; connected = false;
      try { c.end(true); } catch (e) { /* already closed */ }
      failStreak++; if (failStreak >= 2 || !everConnected) brokerIdx++;
      var all = failStreak >= CFG.brokers.length;
      setBanner(everConnected ? t("net_lost") : (all ? t("no_broker") : ""));
      renderStatus();
      setTimeout(connect, all ? 4000 : 400);
    }
    c.on("connect", function () {
      if (client !== c) return;
      connected = true; everConnected = true; failStreak = 0; setBanner("");
      sub(topicU); sub(topicP);
      if (state === "search") sub(topicL);
      if (room) sub(roomTopic(room));
      pubPresence(); renderStatus();
    });
    c.on("message", onMessage);
    c.on("error", fail); c.on("close", fail); c.on("offline", fail);
  }
  function setBanner(msg) { var b = $("net-banner"); b.textContent = msg; b.hidden = !msg; }

  function pubPresence() { pub(topicP, { id: sid }); }
  setInterval(pubPresence, 20000);
  function onlineCount() {
    var now = Date.now(), n = 1;
    for (var k in seenPresence) { if (now - seenPresence[k] > 55000) delete seenPresence[k]; else if (k !== sid) n++; }
    return n;
  }
  function renderOnline() {
    var n = onlineCount();
    $("home-online-count").textContent = n; $("online-count").textContent = n;
    $("home-online").hidden = !connected; $("online").hidden = !connected;
  }
  setInterval(renderOnline, 3000);

  function onMessage(topic, payload) {
    var m; try { m = JSON.parse(payload.toString()); } catch (e) { return; }
    if (!m || typeof m !== "object") return;
    if (topic === topicP) { if (m.id) { seenPresence[m.id] = Date.now(); renderOnline(); } }
    else if (topic === topicL) onLobby(m);
    else if (topic === topicU) onPrivate(m);
    else if (room && topic === roomTopic(room)) onRoom(m);
  }

  /* ---------- matching ---------- */
  var state = "idle";            // idle | search | chat | ended
  var searchStart = 0, searchTimer = 0, myKey = null;
  var cands = {}, tried = {}, pending = null;
  var room = null, peer = null, aesKey = null, roomBuf = [];

  var roomTopic = function (r) { return NS + "/r/" + r; };
  function me() { return { sc: scope, bd: isBD, it: interests }; }
  function compatible(o, elapsed) {
    var m = me();
    if ((m.sc === "bd" && !o.bd) || (o.sc === "bd" && !m.bd)) return false;
    if (!m.it.length || !o.it || !o.it.length) return true;
    if (m.it.some(function (x) { return o.it.indexOf(x) >= 0; })) return true;
    return elapsed >= CFG.interestWaitSec;
  }
  var elapsedSec = function () { return (Date.now() - searchStart) / 1000; };

  function startSearch() {
    if (pending) dropPending();
    stopSearch();
    state = "search"; searchStart = Date.now(); cands = {}; tried = {}; pending = null;
    resetChatUI(); renderStatus();
    myKey = newKeyPair();
    sub(topicL);
    searchTimer = setInterval(searchTick, 1500);
    searchTick();
  }
  function stopSearch() {
    clearInterval(searchTimer); searchTimer = 0;
    if (state === "search") unsub(topicL);
  }
  function searchTick() {
    if (state !== "search") return;
    var m = me(); pub(topicL, { id: sid, did: did, sc: m.sc, bd: m.bd, it: m.it, v: 1 });
    tryClaim();
  }
  function onLobby(m) {
    if (state !== "search" || !m.id || m.id === sid || blocked.indexOf(m.did) >= 0) return;
    cands[m.id] = { id: m.id, did: m.did, sc: m.sc, bd: !!m.bd, it: Array.isArray(m.it) ? m.it.slice(0, 8) : [], seen: Date.now() };
    tryClaim();
  }
  function tryClaim() {
    if (state !== "search" || pending) return;
    var now = Date.now(), pick = null;
    for (var id in cands) {
      var c = cands[id];
      if (now - c.seen > 5000) { delete cands[id]; continue; }
      if (!(sid > id) || (tried[id] && now - tried[id] < 8000)) continue;
      if (compatible(c, elapsedSec())) { pick = c; break; }
    }
    if (!pick) return;
    var r = rand(8), mine = myKey;
    pending = { to: pick.id, did: pick.did, room: r, key: mine };
    sub(roomTopic(r)); roomBuf = []; room = r;
    mine.then(function (k) {
      var m = me();
      pub(NS + "/u/" + pick.id, { t: "claim", from: sid, did: did, room: r, sc: m.sc, bd: m.bd, it: m.it, pk: k.pub });
    });
    var p = pending;
    p.timer = setTimeout(function () { if (pending === p) dropPending(); }, 3500);
  }
  function dropPending() {
    if (!pending) return;
    clearTimeout(pending.timer); tried[pending.to] = Date.now();
    unsub(roomTopic(pending.room)); if (room === pending.room) room = null;
    pending = null;
  }
  function onPrivate(m) {
    if (m.t === "claim") {
      var ok = state === "search" && !pending && m.from && m.pk && m.room && blocked.indexOf(m.did) < 0 &&
        compatible({ sc: m.sc, bd: !!m.bd, it: Array.isArray(m.it) ? m.it : [] }, elapsedSec());
      if (!ok) return pub(NS + "/u/" + m.from, { t: "reject", room: m.room });
      state = "joining"; clearInterval(searchTimer); searchTimer = 0; unsub(topicL);
      room = m.room; roomBuf = []; sub(roomTopic(room));
      myKey.then(function (k) {
        return deriveKey(k.priv, m.pk).then(function (key) {
          pub(NS + "/u/" + m.from, { t: "accept", from: sid, room: m.room, pk: k.pub });
          enterChat(m.room, { id: m.from, did: m.did }, key);
        });
      }).catch(function () { room = null; startSearch(); });
    } else if (m.t === "accept") {
      if (!pending || pending.room !== m.room || pending.to !== (m.from || pending.to)) {
        if (m.room) pub(NS + "/u/" + (m.from || ""), { t: "cancel", room: m.room });
        return;
      }
      var p = pending; clearTimeout(p.timer);
      p.key.then(function (k) { return deriveKey(k.priv, m.pk); }).then(function (key) {
        if (pending !== p || state !== "search") return;
        pending = null; clearInterval(searchTimer); searchTimer = 0; unsub(topicL);
        enterChat(p.room, { id: p.to, did: p.did }, key);
      }).catch(function () { dropPending(); });
    } else if (m.t === "reject") {
      if (pending && pending.room === m.room) dropPending();
    } else if (m.t === "cancel") {
      if (room && room === m.room && state === "chat" && !hadMessages) { leaveRoom(false); startSearch(); }
    }
  }

  /* ---------- chat ---------- */
  var hadMessages = false, lastPeerSeen = 0, hbTimer = 0, typingHide = 0, lastTypingSent = 0, lastSend = 0, chatLog = [];

  function enterChat(r, p, key) {
    room = r; peer = p; aesKey = key; state = "chat"; hadMessages = false; chatLog = [];
    lastPeerSeen = Date.now();
    var buf = roomBuf; roomBuf = [];
    buf.forEach(onRoom);
    sysMsg(t("sys_found")); beep();
    setComposer(true); renderStatus(); renderEndLabel();
    $("btn-report").disabled = false; $("btn-block").disabled = false; $("btn-next").disabled = false;
    sendEnc({ t: "p" });
    hbTimer = setInterval(function () {
      sendEnc({ t: "p" });
      if (state === "chat" && Date.now() - lastPeerSeen > 30000) peerGone(t("sys_lost"));
    }, 8000);
  }
  function sendEnc(obj) {
    if (!aesKey || !room) return;
    var r = room;
    encrypt(aesKey, obj).then(function (env) { pub(roomTopic(r), env); });
  }
  function onRoom(m) {
    if (m.f === sid) return;
    if (!aesKey) { if (state === "joining" || (pending && room === pending.room)) roomBuf.push(m); return; }
    decrypt(aesKey, m).then(function (o) {
      lastPeerSeen = Date.now();
      if (o.t === "m" && typeof o.x === "string") {
        var txt = o.x.slice(0, 500);
        hadMessages = true; hideTyping(); addMsg("them", txt); chatLog.push({ who: "stranger", text: txt, at: Date.now() });
        if (document.hidden || soundOn) beep();
      } else if (o.t === "ty") showTyping();
      else if (o.t === "bye") peerGone(t("sys_left"));
    }).catch(function () { /* wrong key or garbage: ignore */ });
  }
  function peerGone(msg) {
    if (state !== "chat") return;
    clearInterval(hbTimer); state = "ended"; hideTyping();
    sysMsg(msg); setComposer(false); renderStatus(); renderEndLabel();
    unsub(roomTopic(room));
  }
  function leaveRoom(sayBye) {
    clearInterval(hbTimer);
    if (room) {
      if (sayBye && aesKey) sendEnc({ t: "bye" });
      var r = room; setTimeout(function () { unsub(roomTopic(r)); }, 600);
    }
    room = null; aesKey = null; roomBuf = [];
  }
  function endToHome() {
    if (pending) dropPending();
    if (room) leaveRoom(state === "chat");
    stopSearch(); state = "idle"; peer = null; resetChatUI(); show("home");
  }
  function next() {
    if (state === "chat") leaveRoom(true);
    else if (room) leaveRoom(false);
    startSearch();
  }
  window.addEventListener("pagehide", function () { if (state === "chat") sendEnc({ t: "bye" }); });

  /* ---------- chat ui ---------- */
  function resetChatUI() {
    $("messages").innerHTML = ""; hideTyping(); setComposer(false);
    $("btn-report").disabled = true; $("btn-block").disabled = true; $("btn-next").disabled = true;
    $("composer-warn").hidden = true; $("chat-menu").hidden = true;
  }
  function setComposer(on) { $("msg-input").disabled = !on; $("send-btn").disabled = !on; if (on) $("msg-input").focus(); }
  function renderStatus() {
    var s = !connected && state !== "idle" ? t("connecting") : state === "search" ? t("looking") : state === "chat" ? t("connected") : state === "ended" ? t("left_st") : "";
    $("status").textContent = s;
  }
  function renderEndLabel() { $("btn-end-l").textContent = t(state === "search" ? "cancel_search" : "end_chat"); }
  function scrollDown() { var m = $("messages"); m.scrollTop = m.scrollHeight; }
  function addMsg(who, text) {
    var d = document.createElement("div"); d.className = "msg " + (who === "me" ? "me" : "them"); d.textContent = text;
    $("messages").appendChild(d); scrollDown();
  }
  function sysMsg(text) { var d = document.createElement("div"); d.className = "sys"; d.textContent = text; $("messages").appendChild(d); scrollDown(); }
  function showTyping() { $("typing").hidden = false; clearTimeout(typingHide); typingHide = setTimeout(hideTyping, 4000); scrollDown(); }
  function hideTyping() { $("typing").hidden = true; clearTimeout(typingHide); }

  var PRIVATE_RE = /(https?:\/\/|www\.|\.(com|net|org|xyz|me|bd|io)\b|@\w{3,}|\b(?:\+?880|0)1[3-9][\d\s-]{8,}|\b\d[\d\s-]{9,}\d\b|facebook|instagram|whatsapp|telegram|imo\b|snapchat)/i;
  function bn2en(s) { return s.replace(/[০-৯]/g, function (d) { return "০১২৩৪৫৬৭৮৯".indexOf(d); }); }

  $("composer").addEventListener("submit", function (e) {
    e.preventDefault();
    var inp = $("msg-input"), text = inp.value.trim();
    if (!text || state !== "chat") return;
    var w = $("composer-warn");
    if (Date.now() - lastSend < 400) { w.textContent = t("slow"); w.hidden = false; return; }
    if (PRIVATE_RE.test(bn2en(text))) { w.textContent = t("warn_priv"); w.hidden = false; return; }
    w.hidden = true; lastSend = Date.now(); hadMessages = true;
    sendEnc({ t: "m", x: text }); addMsg("me", text); chatLog.push({ who: "me", text: text, at: Date.now() });
    inp.value = ""; inp.style.height = "auto"; inp.focus();
  });
  $("msg-input").addEventListener("input", function () {
    var el = this; el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 120) + "px";
    $("composer-warn").hidden = true;
    if (state === "chat" && Date.now() - lastTypingSent > 2000) { lastTypingSent = Date.now(); sendEnc({ t: "ty" }); }
  });
  $("msg-input").addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("composer").requestSubmit(); }
  });
  $("btn-next").addEventListener("click", next);

  /* menu */
  function closeMenu() { $("chat-menu").hidden = true; $("menu-btn").setAttribute("aria-expanded", "false"); }
  $("menu-btn").addEventListener("click", function (e) {
    e.stopPropagation(); var h = $("chat-menu").hidden; $("chat-menu").hidden = !h; this.setAttribute("aria-expanded", String(h));
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".menu-wrap")) closeMenu(); });
  $("chat-menu").addEventListener("click", function (e) { if (e.target.closest("button") && !e.target.closest(".theme-btn, #sound-btn")) closeMenu(); });

  $("btn-end").addEventListener("click", function () {
    if (state === "chat") $("dlg-leave").showModal(); else endToHome();
  });
  $("dlg-leave").addEventListener("close", function () { if (this.returnValue === "leave") { sysMsg(t("sys_you_left")); endToHome(); } this.returnValue = ""; });
  $("btn-report").addEventListener("click", function () { $("dlg-report").showModal(); });
  $("btn-block").addEventListener("click", function () { $("dlg-block").showModal(); });

  function blockPeer() {
    if (peer && peer.did && blocked.indexOf(peer.did) < 0) { blocked.push(peer.did); store.set("sc_blocked", blocked.slice(-500)); }
  }
  $("dlg-block").addEventListener("close", function () {
    if (this.returnValue === "block") { blockPeer(); toast(t("blocked")); next(); }
    this.returnValue = "";
  });
  $("dlg-report").addEventListener("close", function () {
    var reason = this.returnValue; this.returnValue = "";
    if (!reason || reason === "cancel") return;
    if (CFG.reportEndpoint) {
      try {
        fetch(CFG.reportEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, mode: "no-cors",
          body: JSON.stringify({ reason: reason, strangerDevice: peer && peer.did, reporterDevice: did, at: new Date().toISOString(), messages: chatLog.slice(-40) }) });
      } catch (e) { /* best effort */ }
    }
    blockPeer(); toast(t("reported")); next();
  });

  /* ---------- gate, interests ---------- */
  function renderInterestSummary() {
    $("it-sum").textContent = interests.length ? t("it_n", { n: interests.length }) : t("it_none");
    $("it-go").textContent = t(interests.length ? "edit" : "add");
  }
  var draft = [];
  function renderPills() {
    var box = $("it-pills"); box.innerHTML = "";
    INTERESTS.forEach(function (n) {
      var b = document.createElement("button"); b.type = "button"; b.className = "pill" + (draft.indexOf(n) >= 0 ? " on" : ""); b.textContent = n;
      b.addEventListener("click", function () {
        var i = draft.indexOf(n);
        if (i >= 0) draft.splice(i, 1); else if (draft.length < 8) draft.push(n);
        renderPills();
      });
      box.appendChild(b);
    });
  }
  $("it-open").addEventListener("click", function () { draft = interests.slice(); renderPills(); $("dlg-it").showModal(); });
  $("it-save").addEventListener("click", function () { interests = draft.slice(); store.set("sc_it", interests); renderInterestSummary(); $("dlg-it").close(); });
  $("it-off").addEventListener("click", function () { interests = []; store.set("sc_it", interests); renderInterestSummary(); $("dlg-it").close(); });

  $("start-btn").addEventListener("click", function () { show("gate"); });
  $("gate-back").addEventListener("click", function () { show("home"); });
  $("chk-agree").addEventListener("change", function () { $("gate-submit").disabled = !this.checked; });
  document.querySelectorAll("input[name=scope]").forEach(function (r) { r.checked = r.value === scope; });
  $("gate-form").addEventListener("submit", function (e) {
    e.preventDefault();
    scope = document.querySelector("input[name=scope]:checked").value; store.set("sc_scope", scope);
    var err = $("gate-error");
    if (scope === "bd" && !isBD) { err.textContent = t("bd_only_err"); err.hidden = false; return; }
    err.hidden = true;
    show("chat"); startSearch();
  });

  /* ---------- boot ---------- */
  document.getElementById("chk-agree").checked = false;
  applyLang();
  connect();
})();
