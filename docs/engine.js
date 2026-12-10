/* MARKETING OS - on-device engine (Demo Mode). Runs fully offline inside the app/browser. */
(function (root) {
  const KEY = "marketing_os_v1";
  const DEMO = "[DEMO MODE - sample output, not real data]";
  const AGENTS = [
    ["ceo", "CEO / Marketing Manager", "Understands goals, makes the plan, coordinates everyone"],
    ["research", "Market Research", "Studies market, competitors and trends"],
    ["strategy", "Marketing Strategy", "Builds Attention-Trust-Conversion plans"],
    ["content", "Content Writer", "Writes captions, hooks, scripts, calendars"],
    ["creative", "Creative Design", "Creates design briefs and visual plans"],
    ["video", "Video", "Reels scripts, storyboards, video ideas"],
    ["social", "Social Media Manager", "Schedules and publishes approved posts"],
    ["ads", "Advertisement", "Plans paid campaigns, never spends without approval"],
    ["engagement", "Engagement", "Prepares replies to comments and messages"],
    ["leads", "Lead Generation", "Organises enquiries and follow-ups"],
    ["analytics", "Analytics", "Tracks results and finds winners"],
    ["quality", "Quality & Compliance", "Checks quality, duplicates, policy, approvals"],
    ["reporting", "Reporting", "Daily, weekly, monthly reports"],
  ];
  const NAMES = Object.fromEntries(AGENTS.map(a => [a[0], a[1]]));
  const STAGES = ["New", "Contacted", "Interested", "Qualified", "Negotiation", "Converted", "Lost"];
  const INTEG = [["Google Gemini", "AI"], ["OpenAI", "AI"], ["Canva", "Design"], ["Instagram Graph API", "Social"], ["Meta APIs", "Social"],
    ["YouTube Data API", "Social"], ["LinkedIn APIs", "Social"], ["Metricool", "Scheduling"], ["Google Sheets", "Data"],
    ["Microsoft 365", "Data"], ["Email service", "Business"], ["Cloud storage", "Business"]];

  let mem = null;
  const store = {
    get() { try { return root.localStorage.getItem(KEY); } catch (e) { return mem; } },
    set(v) { try { root.localStorage.setItem(KEY, v); } catch (e) { mem = v; } },
    del() { try { root.localStorage.removeItem(KEY); } catch (e) { mem = null; } },
  };
  const fresh = () => ({ v: 1, seed: Math.floor(Math.random() * 1e6) + 1, nid: 1,
    biz: { name: "My Business", industry: "Real estate", city: "", tone: "Friendly and professional", audience: "Local customers", colors: "#7c3aed,#3b82f6" },
    projects: [], tasks: [], leads: [], autos: [], props: [], logs: [] });
  function load() { let d = null; try { d = JSON.parse(store.get()); } catch (e) {} return d && d.v ? d : fresh(); }
  let DB = load();
  const save = () => store.set(JSON.stringify(DB));
  const nid = () => DB.nid++;
  const now = () => new Date().toISOString().slice(0, 19).replace("T", " ");
  const log = m => { DB.logs.push({ ts: now(), msg: m }); if (DB.logs.length > 200) DB.logs.shift(); };
  const hist = (t, e) => t.history.push({ ts: now(), event: e });
  const clone = o => JSON.parse(JSON.stringify(o));
  const fail = m => { throw new Error(m); };

  function plan(cmd) {
    const c = cmd.toLowerCase(), has = (...w) => w.some(x => c.includes(x));
    const S = (key, agent, title, deps, appr) => ({ key, agent, title, deps, appr });
    const st = [
      S("ceo", "ceo", "Understand the goal and create the project plan", [], 0),
      S("research", "research", "Research market, audience and competitors", ["ceo"], 0),
      S("strategy", "strategy", "Build the Attention-Trust-Conversion strategy", ["research"], 0),
      S("content", "content", "Write captions, hooks and content calendar", ["strategy"], 0),
      S("creative", "creative", "Create design briefs for posts and carousels", ["content"], 0),
    ];
    const qa = ["content", "creative"];
    if (has("reel", "video", "youtube", "short")) { st.push(S("video", "video", "Write Reels script and storyboard", ["content"], 0)); qa.push("video"); }
    st.push(S("quality", "quality", "Check quality, duplicates, brand and policy", qa, 0));
    st.push(S("social", "social", "Schedule posts for publishing", ["quality"], 1));
    const last = ["social"];
    if (has("ad ", "ads", "paid", "campaign", "meta", "google", "budget")) { st.push(S("ads", "ads", "Prepare paid ad campaign (launch needs your approval)", ["strategy", "creative"], 1)); last.push("ads"); }
    if (has("enquir", "comment", "message", "dm", "reply", "manage")) { st.push(S("engagement", "engagement", "Prepare replies to comments and messages", ["quality"], 0)); last.push("engagement"); }
    if (has("lead", "enquir", "customer", "prospect", "crm")) { st.push(S("leads", "leads", "Organise leads and follow-up suggestions", ["quality"], 0)); last.push("leads"); }
    st.push(S("analytics", "analytics", "Prepare tracking plan and sample analytics", last, 0));
    st.push(S("reporting", "reporting", "Create the final report", ["analytics"], 0));
    return st;
  }

  function createProject(command, title, steps, extra) {
    steps = steps || plan(command);
    title = title || (command.length > 60 ? command.slice(0, 60) + "..." : command);
    const pid = nid();
    DB.projects.push({ id: pid, title, command, created: now() });
    const ids = {};
    steps.forEach((s, i) => {
      const id = nid(); ids[s.key] = id;
      DB.tasks.push({ id, project_id: pid, agent: s.agent, title: s.title, input: { command, extra: extra || {} },
        expected: "Text result from the " + NAMES[s.agent] + " agent", priority: steps.length - i, status: "Pending",
        needs_approval: s.appr, history: [{ ts: now(), event: "Created (Pending)" }], result: "",
        depends_on: s.deps.filter(k => ids[k]).map(k => ids[k]), retries: 0 });
    });
    log("Project created: " + title + " (" + steps.length + " tasks)");
    save();
    return pid;
  }

  function produce(t) {
    const b = DB.biz, name = b.name || "your business", ind = b.industry || "your industry", city = b.city || "your city";
    const tone = b.tone || "friendly", aud = b.audience || "local customers", cmd = t.input.command, ex = t.input.extra || {};
    const tag = s => s.replace(/ /g, "");
    const T = {
      ceo: `Goal understood: "${cmd}"\nBusiness: ${name} (${ind}, ${city})\nPlan: research -> strategy -> content -> design -> quality check -> approval -> scheduling -> analytics -> report.\nApproval is required before anything is published or any money is spent.`,
      research: `Market snapshot for ${ind} in ${city} (sample insights):\n- Customers search for trust signals: reviews, real photos, clear prices.\n- Short videos and carousels usually get more saves than single images.\n- Competitors often post offers but rarely answer questions in comments - an opportunity.\nTarget audience: ${aud}.\nNote: sample research. Real research needs Phase 2 (AI + data integrations).`,
      strategy: `ATTENTION: short Reels and carousels that show real ${ind} results.\nTRUST: customer stories, behind-the-scenes, honest FAQs, tone: ${tone}.\nCONVERSION: clear call to action - 'Message us' or 'Book a call'; track enquiries in CRM.\nPlans: 7-day launch, 30-day growth, 90-day scale. No guaranteed reach, followers or sales.`,
      content: `Sample 7-day calendar for ${name}:\nDay 1 - Intro post: who we are and who we help\nDay 2 - Carousel: 5 mistakes ${aud} make\nDay 3 - Reel: a day at ${name}\nDay 4 - Customer story\nDay 5 - FAQ post\nDay 6 - Offer or tip\nDay 7 - Weekly recap + call to action\n\nSample caption:\n"Looking for a trusted ${ind} partner in ${city}? Here is what we learned helping ${aud}. Message us to start. #${tag(ind)} #${tag(city)}"`,
      creative: `Design brief (use brand colors ${b.colors || ""}):\n- Carousel: 6 slides, big headline on slide 1, one idea per slide, final slide with call to action.\n- Post: clean photo, 6 words max on image.\n- Keep fonts and colors the same on every design.\nCanva is not connected in Demo Mode - create these in Canva manually for now.`,
      video: "Reel script (30 sec, sample):\nHook (0-3s): 'Most people get this wrong...'\nBody (3-25s): 3 quick tips with on-screen text\nEnd (25-30s): 'Follow for more. Message us to start.'\nStoryboard: 5 shots - face, text tip 1, tip 2, tip 3, logo + call to action.",
      quality: "Quality check (sample):\n- Brand tone: OK\n- Duplicate content: none found\n- Platform policy: no banned claims, no guaranteed-results wording\n- Approval needed before publishing: YES",
      social: "Publishing schedule (sample): Mon 7 PM, Wed 7 PM, Fri 6 PM.\nWaiting for your approval. In Demo Mode nothing is actually posted to any social account.",
      ads: `Ad plan (sample, NOT launched):\nObjective: ${ex.objective || "Leads"}\nPlatform: ${ex.platform || "Meta Ads"}\nAudience: ${ex.audience || aud}\nDaily limit: ${ex.daily || "not set"}  |  Total budget: ${ex.budget || "not set"}\nCreative preview: carousel + short Reel.\nNo money is spent in Demo Mode. In real mode you must approve before launch.`,
      engagement: "Sample replies:\n- Q: 'Price?' -> 'Thanks for asking! Please send us a message and we will share the details.'\n- Sensitive or angry messages are escalated to you, not auto-answered.",
      leads: `Lead plan (sample):\n- Capture only people who contacted you or gave consent.\n- Stages: ${STAGES.join(", ")}.\n- Follow up within 24 hours; use the Leads & CRM page.`,
      analytics: "Tracking plan: reach, impressions, engagement rate, saves, shares, clicks, leads, conversions.\nSee the Analytics page - values there are SAMPLE data in Demo Mode.",
      reporting: "FINAL REPORT (sample)\nCompleted tasks and results are listed in this project.\nNext actions: connect real AI (Phase 2), connect social accounts, then publish approved posts.",
    };
    return DEMO + "\n" + (T[t.agent] || "Done.");
  }

  // ---------- AI (Gemini) ----------
  const CFG = { pace: 4000, retry429: 30000, retry: 8000 };
  const ABOUT = Object.fromEntries(AGENTS.map(a => [a[0], a[2]]));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const S = () => (DB.ai = DB.ai || { key: "", model: "", enabled: false, verified: false });
  const aiOn = () => { const a = S(); return !!(a.enabled && a.verified && a.key && a.model); };
  let busy = false, lastAI = 0;
  const GBASE = "https://generativelanguage.googleapis.com/v1beta/models";

  async function gfetch(url, opts) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 60000);
    let res;
    try { res = await fetch(url, Object.assign({ signal: ctl.signal }, opts)); }
    catch (e) { clearTimeout(to); throw new Error(e && e.name === "AbortError" ? "The AI took too long. Check your internet and try again." : "Could not reach Google AI. Check your internet connection."); }
    clearTimeout(to);
    let j = {}; try { j = await res.json(); } catch (e) {}
    if (!res.ok) { const er = new Error(String((j.error && j.error.message) || ("AI request failed (" + res.status + ")")).slice(0, 220)); er.status = res.status; throw er; }
    return j;
  }
  async function callGemini(model, sys, user, maxTok) {
    const j = await gfetch(GBASE + "/" + encodeURIComponent(model) + ":generateContent", {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": S().key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: user }] }], generationConfig: { temperature: 0.7, maxOutputTokens: maxTok || 4096 } }) });
    const c = j.candidates && j.candidates[0];
    const text = c && c.content && c.content.parts ? c.content.parts.map(x => x.text || "").join("").trim() : "";
    return { text, blocked: j.promptFeedback && j.promptFeedback.blockReason };
  }
  const strip = r => (r || "").replace(/^\[[^\]]*\]\n?/, "").replace(/\n\nSIMULATED:[\s\S]*$/, "");
  function sysPrompt(t) {
    const b = DB.biz;
    return `You are the "${NAMES[t.agent]}" agent inside MARKETING OS, an AI marketing department. Your role: ${ABOUT[t.agent]}.\n` +
      `Business: ${b.name} | Industry: ${b.industry} | City: ${b.city || "not given"} | Tone: ${b.tone} | Audience: ${b.audience} | Brand colors: ${b.colors}.\n` +
      `Rules: Write in clear, simple English. Be concise and practical (about 300 words maximum, short headings, bullets where useful). ` +
      `Never promise guaranteed followers, reach or sales. Do not invent statistics, prices, competitor facts or metrics: you have no internet access and no account data, so mark every assumption with "(assumption)". ` +
      `Never claim anything was published, scheduled, sent or paid for: you only prepare drafts and plans that the user must approve. Follow platform policies and respect customer consent.`;
  }
  function userPrompt(t) {
    const ex = t.input.extra || {}, exs = Object.keys(ex).filter(k => ex[k]).map(k => k + ": " + ex[k]).join(", ");
    const ctx = DB.tasks.filter(x => x.project_id === t.project_id && x.status === "Completed" && x.id !== t.id)
      .map(x => "### " + NAMES[x.agent] + "\n" + strip(x.result).slice(0, 1200)).join("\n\n");
    return `Project goal from the user: "${t.input.command}"\nYour task: ${t.title}\n${exs ? "Details: " + exs + "\n" : ""}${ctx ? "\nWork already done by teammates (build on it, do not repeat it):\n" + ctx + "\n" : ""}\nWrite your output now.`;
  }

  function settle(t, text) {
    t.result = text;
    if (t.needs_approval) { t.status = "Waiting for Approval"; hist(t, "Waiting for your approval"); log("Approval needed: " + t.title); }
    else { t.status = "Completed"; hist(t, "Completed"); }
  }
  function finish(t) {
    try { if (t.status !== "Running") return; settle(t, produce(t)); }
    catch (e) {
      t.retries++;
      if (t.retries < 3) { t.status = "Pending"; hist(t, "Error: " + e.message + ". Retry " + t.retries + "/2"); }
      else { t.status = "Failed"; hist(t, "Failed: " + e.message); }
    }
  }
  async function finishAI(t) {
    try {
      const w = lastAI + CFG.pace - Date.now(); if (w > 0) await sleep(w);
      lastAI = Date.now();
      const r = await callGemini(S().model, sysPrompt(t), userPrompt(t), 4096);
      if (t.status !== "Running") return;
      if (!r.text) throw new Error(r.blocked ? "The AI blocked this request (" + r.blocked + ")." : "The AI returned an empty answer.");
      settle(t, "[AI-generated by Gemini (" + S().model + ") - review before use]\n" + r.text);
    } catch (e) {
      if (t.status !== "Running") return;
      t.retries++;
      if (t.retries < 4) { t.status = "Pending"; t.wait_until = Date.now() + (e.status === 429 ? CFG.retry429 : CFG.retry) * t.retries; hist(t, "AI error: " + e.message + " Retry " + t.retries + "/3"); }
      else { t.status = "Failed"; hist(t, "Failed: " + e.message); }
    }
  }

  function stepOnce() {
    if (busy) return true;
    const run = DB.tasks.find(t => t.status === "Running");
    if (run) {
      if (aiOn()) { busy = true; finishAI(run).catch(() => {}).then(() => { busy = false; save(); }); return true; }
      finish(run); save(); return true;
    }
    const nowMs = Date.now();
    const pend = DB.tasks.filter(t => t.status === "Pending" && (t.wait_until || 0) <= nowMs).sort((a, b) => b.priority - a.priority || a.id - b.id);
    for (const t of pend) {
      const ds = t.depends_on.map(id => DB.tasks.find(x => x.id === id));
      if (ds.some(d => d && d.status === "Cancelled")) { t.status = "Cancelled"; hist(t, "Cancelled (a task it depends on was cancelled)"); save(); return true; }
      if (ds.some(d => d && d.status !== "Completed")) continue;
      hist(t, "Assigned to " + NAMES[t.agent]); t.status = "Running"; hist(t, "Running"); save(); return true;
    }
    return false;
  }

  function taskAction(id, action) {
    const t = DB.tasks.find(x => x.id === id);
    if (!t) fail("Task not found.");
    const s = t.status;
    if (action === "approve" && s === "Waiting for Approval") {
      t.result += "\n\nSIMULATED: approved by you. No real post, ad or spend happened because this is Demo Mode.";
      t.status = "Completed"; hist(t, "Approved by user (simulated action)");
    } else if (action === "reject" && s === "Waiting for Approval") { t.status = "Cancelled"; hist(t, "Rejected by user"); }
    else if (action === "cancel" && ["Pending", "Assigned", "Running", "Waiting for Approval"].includes(s)) { t.status = "Cancelled"; hist(t, "Cancelled by user"); }
    else if (action === "retry" && ["Failed", "Cancelled"].includes(s)) { t.status = "Pending"; t.retries = 0; hist(t, "Retry requested by user"); }
    else fail("That action is not possible for this task now.");
    log("Task " + id + ": " + action); save();
  }

  function projectStatus(ts) {
    const s = ts.map(t => t.status);
    if (!s.length) return "Pending";
    if (s.every(x => x === "Completed")) return "Completed";
    if (s.includes("Failed")) return "Failed";
    if (s.includes("Waiting for Approval")) return "Waiting for Approval";
    if (s.every(x => x === "Cancelled" || x === "Completed")) return "Cancelled";
    if (s.includes("Running") || s.includes("Assigned")) return "Running";
    return "Pending";
  }
  const withName = t => Object.assign(clone(t), { agent_name: NAMES[t.agent] || t.agent });

  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function analytics() {
    const r = mulberry(DB.seed), ri = (a, b) => Math.floor(a + r() * (b - a + 1)), rf = (a, b) => Math.round((a + r() * (b - a)) * 10) / 10;
    const reach = Array.from({ length: 7 }, () => ri(800, 4000));
    const sum = reach.reduce((p, c) => p + c, 0);
    return { label: "SAMPLE DATA (Demo Mode) - not measured from real accounts",
      totals: { "Content published": ri(8, 20), "Reach": sum, "Impressions": sum + ri(500, 3000), "Engagement rate %": rf(2, 7), "Shares": ri(20, 120), "Saves": ri(40, 300),
        "Profile visits": ri(100, 900), "Leads": ri(5, 40), "Conversion rate %": rf(1, 6), "Ad spend": 0, "CPC": 0, "CTR %": 0 },
      series: { days: reach.map((_, i) => "Day " + (i + 1)), reach } };
  }
  function report(period) {
    const ts = DB.tasks, c = s => ts.filter(t => t.status === s).length;
    const L = [DEMO, period[0].toUpperCase() + period.slice(1) + " report - " + now() + " UTC", "",
      "Tasks completed: " + c("Completed"), "Waiting for approval: " + c("Waiting for Approval"),
      "Running or pending: " + (c("Running") + c("Pending") + c("Assigned")), "Failed: " + c("Failed"), "Cancelled: " + c("Cancelled"), "", "Agent activity:"];
    AGENTS.forEach(a => { const m = ts.filter(t => t.agent === a[0]); if (m.length) L.push("- " + a[1] + ": " + m.filter(t => t.status === "Completed").length + "/" + m.length + " done"); });
    L.push("", "Metrics: see Analytics page (sample data in Demo Mode).", "Next actions: review approvals, connect real AI and accounts in Phase 2.");
    return L.join("\n");
  }

  // ---------- leads: analyse + WhatsApp message drafts ----------
  function analyseLeads() {
    const L = DB.leads; if (!L.length) return "No leads yet. Import or add leads first.";
    const by = {}; STAGES.forEach(x => by[x] = 0); L.forEach(l => by[l.stage] = (by[l.stage] || 0) + 1);
    const need = {}; L.forEach(l => { const k = (l.notes || "No requirement noted").trim(); need[k] = (need[k] || 0) + 1; });
    const noPhone = L.filter(l => !l.contact), noFu = L.filter(l => !l.followup), fresh = L.filter(l => l.stage === "New");
    const out = ["LEAD ANALYSIS (calculated from your saved leads)", "", "Total leads: " + L.length, "", "By stage:"];
    STAGES.forEach(x => { if (by[x]) out.push("- " + x + ": " + by[x]); });
    out.push("", "By requirement:");
    Object.entries(need).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => out.push("- " + k + ": " + v));
    out.push("", "Needs attention:");
    out.push("- Not contacted yet (stage New): " + fresh.length + (fresh.length ? " -> " + fresh.slice(0, 8).map(l => l.name).join(", ") : ""));
    out.push("- No phone number saved: " + noPhone.length);
    out.push("- No follow-up date: " + noFu.length);
    out.push("", "Suggested next steps:");
    if (fresh.length) out.push("1. Message the " + fresh.length + " new lead(s) today. Use 'Draft message' on each card.");
    if (noPhone.length) out.push("2. Save phone numbers for " + noPhone.length + " lead(s) so WhatsApp opens their chat directly.");
    out.push("3. Ask every lead for budget, preferred area and move-in date, then move them to Qualified.");
    out.push("4. Review leads stuck in Contacted for more than 2-3 days and follow up once.");
    return out.join("\n");
  }
  function firstName(n) { return String(n || "").trim().split(/\s+/)[0] || "there"; }
  function templateDraft(l) {
    const b = DB.biz, need = (l.notes || "").trim() || "your requirement";
    return "Hello " + firstName(l.name) + ", this is " + (b.name || "our team") + (b.city ? " (" + b.city + ")" : "") + ". Thank you for your enquiry about " + need + ". To show you the best options, could you please share your budget, preferred area and when you want to move in? Happy to arrange a visit.";
  }
  async function draftLead(l) {
    const t = templateDraft(l);
    if (!aiOn()) return { text: t };
    try {
      const w = lastAI + CFG.pace - Date.now(); if (w > 0) await sleep(w); lastAI = Date.now();
      const b = DB.biz;
      const r = await callGemini(S().model,
        "You write short WhatsApp messages for a small business (" + b.name + ", " + b.industry + ", " + (b.city || "India") + "). Tone: " + b.tone + ". Rules: maximum 60 words, friendly and simple, ask for budget, preferred area and move-in date, never invent properties, prices or promises, no emojis spam, no links.",
        "Write one WhatsApp message to a lead named " + firstName(l.name) + ". Their enquiry: " + ((l.notes || "").trim() || "not specified") + ". Sign off with the business name.", 1024);
      if (!r.text) throw new Error("empty");
      return { text: r.text };
    } catch (e) { return { text: t, warn: "AI was not available (" + String(e.message).slice(0, 80) + "). Showing the standard message instead." }; }
  }
  async function analyseWithAI(base) {
    if (!aiOn()) return base + "\n\n(Turn on Gemini in Settings to also get AI advice.)";
    try {
      const L = DB.leads, by = {}, need = {};
      L.forEach(l => { by[l.stage] = (by[l.stage] || 0) + 1; const k = (l.notes || "none").trim(); need[k] = (need[k] || 0) + 1; });
      const w = lastAI + CFG.pace - Date.now(); if (w > 0) await sleep(w); lastAI = Date.now();
      const r = await callGemini(S().model, "You are a practical sales coach for a small real-estate business. Be concise (under 200 words), use short bullets, no invented facts.",
        "Lead summary (no personal details): total " + L.length + "; stages " + JSON.stringify(by) + "; requirements " + JSON.stringify(need) + "; leads without phone " + L.filter(l => !l.contact).length + ". Give the 5 most useful actions for the next 3 days.", 2048);
      return base + "\n\nAI ADVICE (Gemini, uses only counts, no names or numbers):\n" + (r.text || "(empty answer)");
    } catch (e) { return base + "\n\n(AI advice failed: " + String(e.message).slice(0, 100) + ")"; }
  }

  // ---------- properties, matching, today, backup ----------
  const P = () => (DB.props = DB.props || []);
  const pad = n => String(n).padStart(2, "0");
  const dstr = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const todayStr = () => dstr(new Date());
  const plusDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return dstr(d); };
  const activeLead = l => !["Converted", "Lost"].includes(l.stage);
  function parseNeed(notes) {
    const t = String(notes || ""), b = t.match(/(\d)\s?BHK/i);
    return { bhk: b ? +b[1] : 0, kind: /sale|buy|purchase/i.test(t) ? "Sale" : "Rent", text: t.toLowerCase() };
  }
  function matchScore(need, pr) {
    if (pr.status !== "Available" || !need.bhk || +pr.bhk !== need.bhk || pr.kind !== need.kind) return 0;
    let sc = 80; const a = String(pr.area || "").toLowerCase().trim();
    if (a && need.text.includes(a)) sc += 20;
    return sc;
  }
  const matchesForLead = l => { const n = parseNeed(l.notes); return P().map(pr => ({ pr, sc: matchScore(n, pr) })).filter(x => x.sc).sort((a, b) => b.sc - a.sc).map(x => Object.assign(clone(x.pr), { score: x.sc })); };
  const leadsForProp = pr => DB.leads.filter(l => activeLead(l) && matchScore(parseNeed(l.notes), pr));
  function propDraft(pr, l) {
    const b = DB.biz;
    return "Hello " + firstName(l.name) + ", we have a " + pr.bhk + "BHK " + (pr.kind === "Rent" ? "for rent" : "for sale") + (pr.area ? " in " + pr.area : "") +
      (pr.price ? " at Rs. " + pr.price + (pr.kind === "Rent" ? " per month" : "") : "") + ". " + (pr.notes ? String(pr.notes).trim().replace(/\.$/, "") + ". " : "") +
      "Would you like to see it? I can arrange a visit. - " + (b.name || "our team");
  }
  function backupText() {
    const d = Object.assign({}, DB, { logs: [] }); delete d.ai;
    return JSON.stringify({ app: "marketing-os", v: 1, saved: now(), data: d });
  }
  function restoreBackup(text) {
    let d; try { d = JSON.parse(String(text || "").trim()); } catch (e) { fail("This is not a valid backup. Paste the complete backup text."); }
    if (!d || d.app !== "marketing-os" || !d.data || !Array.isArray(d.data.leads)) fail("This is not a MARKETING OS backup.");
    const keep = S(); DB = Object.assign(fresh(), d.data); DB.ai = keep; DB.logs = [];
    const ids = [].concat(DB.projects, DB.tasks, DB.leads, DB.autos, DB.props || []).map(x => x.id || 0);
    DB.nid = Math.max(DB.nid || 1, Math.max(0, ...ids) + 1); P(); save();
    return { leads: DB.leads.length, props: DB.props.length, projects: DB.projects.length };
  }

  async function api(path, method, body) {
    method = method || "GET"; body = body || {};
    const [p, qs] = path.split("?"), q = new URLSearchParams(qs || ""); let m;
    if (method === "GET" && p === "/api/health") return { ok: true, mode: "DEMO", version: "4.0.0" };
    if (method === "GET" && p === "/api/me") return { user: { name: "You", email: "Stored on this device" }, business: clone(DB.biz), mode: "DEMO" };
    if (method === "PUT" && p === "/api/business") { ["name", "industry", "city", "tone", "audience", "colors"].forEach(k => DB.biz[k] = body[k] || ""); log("Business profile updated"); save(); return { ok: true }; }
    if (method === "GET" && p === "/api/agents") return AGENTS.map(a => { const counts = {}; DB.tasks.filter(t => t.agent === a[0]).forEach(t => counts[t.status] = (counts[t.status] || 0) + 1); return { id: a[0], name: a[1], about: a[2], counts }; });
    if (method === "POST" && p === "/api/command") { const text = (body.text || "").trim(); if (text.length < 5) fail("Type your instruction (at least a few words)."); return { project_id: createProject(text) }; }
    if (method === "GET" && p === "/api/projects") return DB.projects.slice().sort((a, b) => b.id - a.id).slice(0, 20).map(pr => { const ts = DB.tasks.filter(t => t.project_id === pr.id).map(withName); return Object.assign(clone(pr), { tasks: ts, status: projectStatus(ts) }); });
    if (method === "GET" && p === "/api/tasks") {
      const al = (q.get("agents") || "").split(",").filter(Boolean), st = q.get("status") || "";
      return DB.tasks.slice().sort((a, b) => b.id - a.id).filter(t => (!al.length || al.includes(t.agent)) && (!st || t.status === st)).slice(0, 100).map(withName);
    }
    if (method === "POST" && (m = p.match(/^\/api\/tasks\/(\d+)\/(\w+)$/))) { taskAction(+m[1], m[2]); return { ok: true }; }
    if (method === "POST" && p === "/api/ads/plan") {
      const ex = {}; ["platform", "objective", "audience", "budget", "daily"].forEach(k => ex[k] = body[k] || "");
      const steps = [{ key: "strategy", agent: "strategy", title: "Audience and objective for the ad campaign", deps: [], appr: 0 },
        { key: "creative", agent: "creative", title: "Ad creative brief", deps: ["strategy"], appr: 0 },
        { key: "ads", agent: "ads", title: "Ad campaign ready - approve to launch (simulated)", deps: ["creative"], appr: 1 }];
      return { project_id: createProject("Ad campaign: " + (ex.objective || "Leads") + " on " + (ex.platform || "Meta Ads"), null, steps, ex) };
    }
    if (method === "GET" && p === "/api/leads") return clone(DB.leads).reverse();
    if (method === "POST" && p === "/api/leads") {
      if (!(body.name || "").trim()) fail("Enter the lead's name.");
      if (!body.consent) fail("Confirm the person agreed to be contacted (consent).");
      DB.leads.push({ id: nid(), name: body.name.trim(), contact: body.contact || "", source: body.source || "", stage: "New", notes: body.notes || "", followup: body.followup || "", consent: 1, created: now() });
      log("Lead added: " + body.name); save(); return { ok: true };
    }
    if (method === "POST" && p === "/api/leads/import") {
      if (!body.consent) fail("Tick the box to confirm these people contacted you or agreed to be contacted.");
      const lines = String(body.text || "").split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      if (!lines.length) fail("Paste at least one line first.");
      let added = 0; const skipped = [];
      for (let raw of lines) {
        let line = raw.replace(/^[\s\-*•\d.)]+(?=\D)/, "").trim(), name = "", contact = "", notes = "";
        if (line.includes("|")) { const parts = line.split("|").map(x => x.trim()); name = parts[0]; contact = parts[1] || ""; notes = parts.slice(2).join(" | "); }
        else {
          const ph = line.match(/(\+?\d[\d\s-]{7,}\d)(?!\s?BHK)/i); if (ph) { contact = ph[1].trim(); line = line.replace(ph[1], " ").replace(/\s+/g, " ").trim(); }
          const m = line.match(/^(.*?)\s+(\d\s?BHK\b.*)$/i);
          if (m) { name = m[1].trim(); notes = m[2].trim(); } else name = line;
        }
        name = name.replace(/[,:;-]+$/, "").trim();
        if (!name) { skipped.push(raw + " (no name)"); continue; }
        const key = (name + "|" + notes).toLowerCase();
        if (DB.leads.some(l => (l.name + "|" + l.notes).toLowerCase() === key)) { skipped.push(name + (notes ? " - " + notes : "") + " (already added)"); continue; }
        DB.leads.push({ id: nid(), name, contact, source: body.source || "WhatsApp", stage: "New", notes, followup: "", consent: 1, created: now() });
        added++;
      }
      log("Leads imported: " + added); save();
      return { added, skipped };
    }
    if (method === "PUT" && (m = p.match(/^\/api\/leads\/(\d+)$/))) {
      const l = DB.leads.find(x => x.id === +m[1]); if (!l) fail("Lead not found.");
      if (body.stage !== undefined) { if (!STAGES.includes(body.stage)) fail("Unknown stage."); l.stage = body.stage; }
      if (body.contact !== undefined) l.contact = String(body.contact).trim().slice(0, 40);
      if (body.notes !== undefined) l.notes = String(body.notes).slice(0, 300);
      if (body.followup !== undefined) l.followup = String(body.followup).slice(0, 20);
      save(); return { ok: true };
    }
    if (method === "GET" && p === "/api/props") return P().slice().sort((a, b) => b.id - a.id).map(pr => { const ls = leadsForProp(pr); return Object.assign(clone(pr), { interested: ls.slice(0, 6).map(l => l.name), interested_count: ls.length }); });
    if (method === "POST" && p === "/api/props") {
      const bhk = +body.bhk || 0, area = (body.area || "").trim(), kind = body.kind === "Sale" ? "Sale" : "Rent";
      if (!bhk) fail("Choose the BHK (number of bedrooms).");
      if (!area && !(body.title || "").trim()) fail("Enter the area or a title.");
      P().push({ id: nid(), title: (body.title || "").trim() || (bhk + "BHK " + kind + (area ? " " + area : "")), area, bhk, kind, price: String(body.price || "").trim(), contact: (body.contact || "").trim(), notes: (body.notes || "").trim(), status: "Available", created: now() });
      log("Property added"); save(); return { ok: true };
    }
    if (method === "PUT" && (m = p.match(/^\/api\/props\/(\d+)$/))) {
      const pr = P().find(x => x.id === +m[1]); if (!pr) fail("Property not found.");
      if (body.status !== undefined) { if (!["Available", "Rented", "Sold"].includes(body.status)) fail("Unknown status."); pr.status = body.status; }
      ["price", "notes", "contact", "area"].forEach(k => { if (body[k] !== undefined) pr[k] = String(body[k]).trim(); });
      save(); return { ok: true };
    }
    if (method === "POST" && (m = p.match(/^\/api\/props\/(\d+)\/delete$/))) { DB.props = P().filter(x => x.id !== +m[1]); save(); return { ok: true }; }
    if (method === "POST" && (m = p.match(/^\/api\/props\/(\d+)\/draft$/))) {
      const pr = P().find(x => x.id === +m[1]), l = DB.leads.find(x => x.id === +body.lead_id);
      if (!pr || !l) fail("Property or lead not found."); return { text: propDraft(pr, l) };
    }
    if (method === "GET" && (m = p.match(/^\/api\/leads\/(\d+)\/matches$/))) { const l = DB.leads.find(x => x.id === +m[1]); if (!l) fail("Lead not found."); return matchesForLead(l); }
    if (method === "POST" && (m = p.match(/^\/api\/leads\/(\d+)\/touch$/))) {
      const l = DB.leads.find(x => x.id === +m[1]); if (!l) fail("Lead not found.");
      l.last_contact = now(); if (l.stage === "New") l.stage = "Contacted"; if (!l.followup) l.followup = plusDays(2);
      save(); return { stage: l.stage, followup: l.followup };
    }
    if (method === "POST" && (m = p.match(/^\/api\/leads\/(\d+)\/reply$/))) {
      const l = DB.leads.find(x => x.id === +m[1]); if (!l) fail("Lead not found.");
      if (!aiOn()) fail("Turn on Gemini in Settings to use the reply helper.");
      const msg = String(body.message || "").trim(); if (msg.length < 2) fail("Paste what the customer wrote first.");
      const w = lastAI + CFG.pace - Date.now(); if (w > 0) await sleep(w); lastAI = Date.now();
      const b = DB.biz;
      const r = await callGemini(S().model, "You reply on WhatsApp for a small business (" + b.name + ", " + b.industry + ", " + (b.city || "India") + "). Tone: " + b.tone + ". Rules: maximum 70 words, simple friendly language, answer what the customer asked, never invent properties, prices, availability or promises (if unsure, say you will confirm), ask one useful next question, no links.",
        "Customer name: " + firstName(l.name) + ". Their enquiry: " + ((l.notes || "").trim() || "not specified") + ".\nCustomer wrote:\n\"" + msg.slice(0, 800) + "\"\nWrite the reply to send.", 1024);
      if (!r.text) fail(r.blocked ? "The AI blocked this message." : "The AI returned an empty answer. Try again.");
      return { text: r.text };
    }
    if (method === "GET" && p === "/api/today") {
      const td = todayStr(), act = DB.leads.filter(activeLead);
      const due = act.filter(l => l.followup && l.followup <= td).sort((a, b) => a.followup.localeCompare(b.followup));
      const fresh = act.filter(l => l.stage === "New" && !due.includes(l));
      return { date: td, due: clone(due), fresh: clone(fresh), approvals: DB.tasks.filter(t => t.status === "Waiting for Approval").length, props_available: P().filter(x => x.status === "Available").length };
    }
    if (method === "GET" && p === "/api/backup") return { text: backupText() };
    if (method === "POST" && p === "/api/restore") return restoreBackup(body.text);
    if (method === "POST" && p === "/api/leads/analyse") return { text: await analyseWithAI(analyseLeads()) };
    if (method === "POST" && (m = p.match(/^\/api\/leads\/(\d+)\/draft$/))) { const l = DB.leads.find(x => x.id === +m[1]); if (!l) fail("Lead not found."); return await draftLead(l); }
    if (method === "GET" && p === "/api/analytics") return analytics();
    if (method === "GET" && p === "/api/automations") return clone(DB.autos).reverse();
    if (method === "POST" && p === "/api/automations") { if (!(body.name && body.command)) fail("Enter a name and an instruction."); DB.autos.push({ id: nid(), name: body.name, schedule: body.schedule || "Weekly", command: body.command, enabled: 1, needs_approval: 1, last_run: "" }); save(); return { ok: true }; }
    if (method === "POST" && (m = p.match(/^\/api\/automations\/(\d+)\/toggle$/))) { const a = DB.autos.find(x => x.id === +m[1]); if (a) a.enabled = 1 - a.enabled; save(); return { ok: true }; }
    if (method === "POST" && (m = p.match(/^\/api\/automations\/(\d+)\/run$/))) { const a = DB.autos.find(x => x.id === +m[1]); if (!a) fail("Automation not found."); const pid = createProject(a.command, "Automation: " + a.name); a.last_run = now(); save(); return { project_id: pid }; }
    if (method === "GET" && p === "/api/integrations") return INTEG.map(i => ({ name: i[0], group: i[1], status: i[0] === "Google Gemini" && aiOn() ? "Connected (key stored on this device)" : "Not connected" }));
    if (method === "GET" && p === "/api/report") return { text: report(q.get("period") || "weekly") };
    if (method === "GET" && p === "/api/logs") return clone(DB.logs).reverse().slice(0, 50);
    if (method === "GET" && p === "/api/ai") { const a = S(); return { has_key: !!a.key, masked: a.key ? a.key.slice(0, 4) + "..." + a.key.slice(-4) : "", model: a.model, enabled: aiOn(), verified: a.verified }; }
    if (method === "PUT" && p === "/api/ai") {
      const a = S();
      if (body.clear) { DB.ai = { key: "", model: "", enabled: false, verified: false }; save(); return { ok: true }; }
      if (body.key) { a.key = String(body.key).trim(); a.verified = false; a.enabled = false; a.model = ""; }
      if (body.enabled !== undefined) { if (body.enabled && !(a.verified && a.key && a.model)) fail("Save your key and test the connection first."); a.enabled = !!body.enabled; }
      save(); return { ok: true };
    }
    if (method === "POST" && p === "/api/ai/test") {
      const a = S(); if (!a.key) fail("Paste your Gemini API key first.");
      const r = await gfetch(GBASE + "?pageSize=100", { headers: { "x-goog-api-key": a.key } });
      const names = (r.models || []).filter(m => (m.supportedGenerationMethods || []).includes("generateContent")).map(m => m.name.replace("models/", ""));
      const bad = /lite|image|tts|live|embed|vision|thinking|audio|robotics|computer|learnlm|gemma/i;
      const flash = names.filter(n => /flash/i.test(n) && !bad.test(n)).sort().reverse();
      const model = flash.find(n => !/preview|exp/i.test(n)) || flash[0] || names.find(n => !bad.test(n));
      if (!model) fail("No usable Gemini model was found for this key.");
      await callGemini(model, "Reply with the single word OK.", "OK?", 1024);
      a.model = model; a.verified = true; a.enabled = true; log("Gemini connected (" + model + ")"); save();
      return { ok: true, model, count: names.length };
    }
    fail("Not found.");
  }

  const MOS = { api, stepOnce, _cfg: CFG, _busy: () => busy, aiOn, reset() { store.del(); DB = fresh(); save(); }, _db: () => DB,
    start() { setInterval(stepOnce, 1100); } };
  root.MOS = MOS;
  if (typeof module !== "undefined") module.exports = MOS;
})(typeof window !== "undefined" ? window : globalThis);
