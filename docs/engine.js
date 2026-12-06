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
    projects: [], tasks: [], leads: [], autos: [], logs: [] });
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

  function finish(t) {
    try {
      if (t.status !== "Running") return;
      t.result = produce(t);
      if (t.needs_approval) { t.status = "Waiting for Approval"; hist(t, "Waiting for your approval"); log("Approval needed: " + t.title); }
      else { t.status = "Completed"; hist(t, "Completed"); }
    } catch (e) {
      t.retries++;
      if (t.retries < 3) { t.status = "Pending"; hist(t, "Error: " + e.message + ". Retry " + t.retries + "/2"); }
      else { t.status = "Failed"; hist(t, "Failed: " + e.message); }
    }
  }

  function stepOnce() {
    const run = DB.tasks.find(t => t.status === "Running");
    if (run) { finish(run); save(); return true; }
    const pend = DB.tasks.filter(t => t.status === "Pending").sort((a, b) => b.priority - a.priority || a.id - b.id);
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

  async function api(path, method, body) {
    method = method || "GET"; body = body || {};
    const [p, qs] = path.split("?"), q = new URLSearchParams(qs || ""); let m;
    if (method === "GET" && p === "/api/health") return { ok: true, mode: "DEMO", version: "2.0.0" };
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
    if (method === "PUT" && (m = p.match(/^\/api\/leads\/(\d+)$/))) { if (!STAGES.includes(body.stage)) fail("Unknown stage."); const l = DB.leads.find(x => x.id === +m[1]); if (l) l.stage = body.stage; save(); return { ok: true }; }
    if (method === "GET" && p === "/api/analytics") return analytics();
    if (method === "GET" && p === "/api/automations") return clone(DB.autos).reverse();
    if (method === "POST" && p === "/api/automations") { if (!(body.name && body.command)) fail("Enter a name and an instruction."); DB.autos.push({ id: nid(), name: body.name, schedule: body.schedule || "Weekly", command: body.command, enabled: 1, needs_approval: 1, last_run: "" }); save(); return { ok: true }; }
    if (method === "POST" && (m = p.match(/^\/api\/automations\/(\d+)\/toggle$/))) { const a = DB.autos.find(x => x.id === +m[1]); if (a) a.enabled = 1 - a.enabled; save(); return { ok: true }; }
    if (method === "POST" && (m = p.match(/^\/api\/automations\/(\d+)\/run$/))) { const a = DB.autos.find(x => x.id === +m[1]); if (!a) fail("Automation not found."); const pid = createProject(a.command, "Automation: " + a.name); a.last_run = now(); save(); return { project_id: pid }; }
    if (method === "GET" && p === "/api/integrations") return INTEG.map(i => ({ name: i[0], group: i[1], status: "Not connected (Demo Mode)" }));
    if (method === "GET" && p === "/api/report") return { text: report(q.get("period") || "weekly") };
    if (method === "GET" && p === "/api/logs") return clone(DB.logs).reverse().slice(0, 50);
    fail("Not found.");
  }

  const MOS = { api, stepOnce, reset() { store.del(); DB = fresh(); save(); }, _db: () => DB,
    start() { setInterval(stepOnce, 1100); } };
  root.MOS = MOS;
  if (typeof module !== "undefined") module.exports = MOS;
})(typeof window !== "undefined" ? window : globalThis);
