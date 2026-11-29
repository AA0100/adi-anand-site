/* Content for adi-anand.site. Edit this file to change what the page says.
   Every figure carries a source tag: CV (October 2026 CV), R&D (internal
   validation on the synthetic Aurelia Noord field), SoW (stated engagement
   target), PUB (public record). Nothing here is a client-verified outcome
   unless the text says so. */

window.SITE = {
  profile: {
    name: "Adi Anand",
    role: "Principal Energy Consultant · Agentic AI and hybrid physics-ML for subsurface and wells",
    eyebrow: "EX-SHELL · PRINCIPAL AT EPAM · THE HAGUE",
    claim: "Reservoir physics and modern AI, built by one person who writes both.",
    lead: "Nineteen years in oil and gas, seventeen of them at Shell across thirteen countries. The first fifteen on simulation, EOR and uncertainty. The last five building agentic, uncertainty-aware software for the same problems. I write the code myself.",
    location: "The Hague, The Netherlands",
    email: "aaedu.10@gmail.com",
    linkedin: "https://www.linkedin.com/in/adi-anand",
    linkedinLabel: "linkedin.com/in/adi-anand",
    updated: "2026-11-29"
  },

  honesty: "Figures come from the October 2026 CV, internal R&D validation or stated engagement targets · the Aurelia Noord field in every visual is synthetic · client names mark engagements, not endorsements · no cookies, no tracking, nothing leaves the browser",

  kpis: [
    { label: "Years in oil and gas", value: "19", unit: "yrs", sub: "17 at Shell", src: "CV" },
    { label: "Countries worked", value: "13", unit: "", sub: "4 continents", src: "CV" },
    { label: "SPE papers", value: "13", unit: "", sub: "1 patent granted", src: "PUB" },
    { label: "Accelerators shipped", value: "10", unit: "+", sub: "7 at production grade", src: "CV" },
    { label: "Platform deployments", value: "11", unit: "+", sub: "from 1 in one year, Shell", src: "CV" },
    { label: "Clients and partners", value: "12", unit: "", sub: "2025 to 2026", src: "CV" }
  ],

  personas: [
    { id: "exec", title: "Executive sponsor", desc: "You decide whether to fund AI in subsurface and want value, clients and risk on one screen.", focus: ["portfolio", "clients", "value"], questions: ["What value does the portfolio create?", "Which clients have seen this work?", "How is uncertainty handled?"] },
    { id: "asset", title: "Asset or subsurface lead", desc: "You run a field and want forecasts, what-ifs and surveillance you can defend in a review.", focus: ["stpf", "wtip", "ltro"], questions: ["How does STPF forecast?", "What does WellPulse flag?", "What is a conformal P10/P50/P90?"] },
    { id: "tech", title: "Technologist or data scientist", desc: "You want to know how the engines are built, tested and exposed to other agents.", focus: ["ip", "aether", "prism"], questions: ["How is AETHER verified?", "What is the hybrid CRM result?", "Which stack do you use?"] },
    { id: "partner", title: "Recruiter or partner", desc: "You want the history, the credentials and a way to reach me.", focus: ["timeline", "education", "contact"], questions: ["Where has Adi worked?", "Which degrees and certifications?", "How do I get in touch?"] }
  ],

  disciplines: [
    { id: "re", name: "Reservoir and petroleum engineering", short: "RE · PE", level: [0.92, 0.96, 0.99], tag: "Expert",
      evidence: "Author of Shell's reservoir modelling guidelines. Pioneered DoE-based stochastic uncertainty at Shell. 13 SPE papers, one patent. Simulation, EOR, PTA, FDP and WRFM across 13 countries." },
    { id: "hyb", name: "Hybrid physics and machine learning", short: "PHYSICS × ML", level: [0.80, 0.88, 0.94], tag: "Expert, forming since 2021",
      evidence: "Conformal and Bayesian state-space uncertainty, universal differential equations, Neural-ODE pressure engines, neural surrogates five to six orders faster than simulation, conservation-law post-processing." },
    { id: "swe", name: "Software engineering", short: "SWE", level: [0.62, 0.74, 0.84], tag: "Strong, advancing on a one-year ladder",
      evidence: "API-first services in FastAPI, React and Next.js consoles, Docker, MCP tool servers, LangGraph agents, 164-test suites, CI. Self-taught, with the gaps named and scheduled." },
    { id: "ds", name: "Data science and optimisation", short: "DS · OPT", level: [0.70, 0.80, 0.88], tag: "Applied, deep where it matters",
      evidence: "Post-graduate in data science (UT Austin McCombs). Advanced CS and AI (CU Boulder). LSTM, XGBoost, Gaussian processes, NSGA-II, Bayesian and surrogate-assisted optimisation." },
    { id: "mba", name: "Business, product and delivery", short: "MBA · PO", level: [0.74, 0.82, 0.90], tag: "Proven at product and programme scale",
      evidence: "MBA (Bradford). Shell-certified Front-End Development Manager. Global Product Owner who scaled an AI platform from 1 to 11+ deployments in a year. Presales across a dozen clients." }
  ],

  capabilities: [
    { group: "Subsurface", items: ["Black-oil, compositional, thermal and chemical EOR simulation", "Fractured and dual-porosity", "Condensate banking", "Streamline simulation", "Integrated subsurface-surface (IPSM)", "CMG STARS · IMEX · CMOST", "OPM Flow", "tNavigator", "Eclipse", "MoReS · SUM++", "Polymer, ASP/SP, WAG, steam EOR", "Saphir · Topaze PTA", "Tracer and fall-off design", "DoE-based stochastic UQ", "Multi-objective assisted history matching", "4D simulation-to-seismic", "SEC reserves and SPE-PRMS", "Stage-gate FDP and concept select", "WRFM and surveillance strategy", "CO2 plume characterisation for CCS"] },
    { group: "Quantitative and ML", items: ["Conformal prediction", "Bayesian state-space models", "Gaussian processes", "Neural surrogates and ROM", "Neural-ODE and UDE hybrids", "LSTM · GRU · Transformers · TCN", "XGBoost · LightGBM", "Capacitance-resistance models", "Ensemble Kalman and ES-MDA", "LHS · Sobol · Plackett-Burman", "NSGA-II · CMA-ES · Bayesian optimisation", "MILP and stochastic programming", "Calibration and reliability diagrams", "P10/P50/P90 by default"] },
    { group: "Software and AI systems", items: ["Python, typed and packaged", "FastAPI", "React · Next.js · Streamlit", "Three.js · react-three-fiber · VTK · deck.gl", "PyTorch", "Docker · Rancher", "Prefect", "LangGraph agents", "MCP tool servers", "RAG over a domain corpus", "Databricks Genie", "Azure · AWS", "pytest · hypothesis", "Sparse automatic differentiation", "CPR-AMG linear solvers"] },
    { group: "Leadership and delivery", items: ["Front-End Development Manager (Shell FEDM)", "Global product ownership", "Decision review boards and JV partners", "Presales and board-ready roadmaps", "48-hour global hackathon design", "Knowledge transfer to partners", "University R&D programmes and in-country value", "Mentoring: WHY → WHAT → HOW"] }
  ],

  /* Portfolio. `art` selects the procedural visual drawn on the card.
     status: BUILT · MVP · PROTOTYPE · POC · DESIGN · R&D */
  products: [
    {
      id: "stpf", name: "STPF", backronym: "Short-Term Production Forecasting · CONFLUX",
      category: "Forecast", status: "BUILT", art: "fan", accent: "teal",
      claim: "Every well's next 6 to 36 months as a calibrated range, served to other agents.",
      what: "A hybrid data-and-physics forecasting service. One cross-well sequence model, a residual learner and decline physics are blended per horizon. Conformal and Bayesian state-space methods give P10/P50/P90 bands with finite-sample coverage per well.",
      engines: ["Hybrid DCA + LSTM + XGBoost blend with horizon-aware weights", "Distribution-free conformal P10/P50/P90, per well and per time window", "One global sequence model with learned well embeddings", "96-feature physics-informed stack: lags, regimes, inter-stream coupling, injection context", "Conservation-law post-processing: mass balance, water-cut bounds, monotonicity", "Provenance-native run IDs and consumer registry", "LangGraph agent with 9 tools, 14-stage pipeline, human-in-the-loop", "FastAPI with 9 endpoints plus an MCP tool server"],
      value: "One trusted forecast reused by infill, reserves, surveillance and workover agents. Repeat analysis drops from days to minutes and stays explainable to a non-specialist.",
      clients: ["TotalEnergies", "Baker Hughes · Leucipa integration", "SLB · knowledge transfer"],
      evidence: [{ k: "WCT MAPE", v: "8.3 %", src: "R&D" }, { k: "GOR MAPE", v: "5.8 %", src: "R&D" }, { k: "Producers auto-fitted", v: "27 of 27", src: "R&D" }],
      stack: ["Python", "PyTorch", "XGBoost", "FastAPI", "Next.js", "MCP", "LangGraph"]
    },
    {
      id: "wtip", name: "WTIP · WellPulse AI", backronym: "Well Test Intelligence Platform",
      category: "Surveillance", status: "BUILT", art: "pulse", accent: "green",
      claim: "An always-on well health monitor where every alarm ships with its reason and its rank.",
      what: "Twelve domain-grounded agents detect, triage and recommend across a field of wells, with human-in-the-loop stage gates on critical decisions and a knowledge base that grows with each endorsed review. Built for an offshore Qatar asset as a step toward autonomous field management.",
      engines: ["Physics-grounded synthesis of 11 missing sensor channels, each flagged for audit", "Rules-as-data anomaly engine with a human diagnosis and a machine reasoning chain", "Isolation Forest, PCA T²/SPE, change points, Chan WOR diagnostics", "Decline-curve stimulation-gain quantification with counterfactuals", "IPR/VLP screening", "12-agent deterministic review with endorse and override", "Three.js 3D reservoir viewer over 21 screens and 6 personas"],
      value: "Failures caught one to two test cycles early with no new hardware. Stated target in the statement of work: 50 to 75 % less well-test monitoring time.",
      clients: ["North Oil Company Qatar", "Microsoft · energy leadership note"],
      evidence: [{ k: "Monitoring time target", v: "−50 to −75 %", src: "SoW" }, { k: "Agents", v: "12", src: "CV" }, { k: "Surrogate ensemble", v: "280 runs", src: "R&D" }],
      stack: ["Python", "scikit-learn", "FastAPI", "React", "Three.js", "Packaged exe"]
    },
    {
      id: "prism", name: "PRISM", backronym: "Physics-Resolved Injection Scenario Module",
      category: "What-if", status: "BUILT", art: "prism", accent: "violet",
      claim: "Answers what a change to injection or pressure would cause, which extrapolation cannot.",
      what: "A standalone causal what-if product for waterflood injection systems. Four layers move from inferred connectivity to time-varying streamlines. PRISM never imports STPF; it consumes it through a versioned HTTP contract and degrades to frozen fixtures with the degradation declared in the payload.",
      engines: ["L1 capacitance-resistance connectivity from rate and pressure signals", "L2 CRMP causal what-if with fractional-flow water cut", "L3 universal-differential-equation hybrid on the analytical core", "L4 time-lapse streamlines, rolling connectivity over 58 windows", "Ports and adapters, circuit breaker, declared provenance on every response", "FastAPI and CLI: doctor · snapshot · train · whatif · ask · serve"],
      value: "22 of 56 inferred injector-producer links connect a producer to an injector that is not its nearest neighbour. That is the difference between a plausible waterflood optimisation and a correct one.",
      clients: ["Baker Hughes · real-time what-if causal analysis", "ADNOC · AIQ"],
      evidence: [{ k: "Non-neighbour links found", v: "22 of 56", src: "R&D" }, { k: "Tests passing", v: "60", src: "R&D" }, { k: "Circuit-open call", v: "0 ms", src: "R&D" }],
      stack: ["Python", "SciPy", "FastAPI", "SVG UI", "CLI"]
    },
    {
      id: "aether", name: "AETHER", backronym: "Agentic multi-fidelity reservoir simulator",
      category: "Simulation", status: "R&D", art: "voxel", accent: "cyan",
      claim: "The agent is the interface. The physics is never the agent.",
      what: "A fully implicit black-oil simulator written from the residual up, with a fidelity ladder from tank balance to full physics, an EOS compositional engine, standalone PVT, SCAL and surface-network packages, and a three-layer agent constellation that runs the workflow in plain language.",
      engines: ["Sparse forward-mode automatic differentiation: residual code is Jacobian code", "Newton with chopping, adaptive steps, CPR-AMG preconditioned GMRES", "Polymer, surfactant, alkali, foam, thermal, solvent, hysteresis, dual porosity", "Fidelity ladder F0 tank → F1 Buckley-Leverett → F2 streamlines → F3 POD-Galerkin and CRM ROM → F4 FIM or OPM Flow", "IMPEC EOS compositional engine, PR and SRK flash", "ECLIPSE deck read and write, SMSPEC/UNSMRY/EGRID I/O, LAS logs", "ES-MDA history matching, LHS and Plackett-Burman ensembles, tornado economics under PSC", "90+ typed tools over CLI, HTTP and MCP; Flight Director, 8 domain leads, 46 specialists", "Simulated HPC in Docker with a fair-share scheduler; Studio with a live 3D voxel model"],
      value: "Any question answered at the cheapest fidelity that resolves it, with a GO/NO-GO audit after every run. Review board, October 2026: conditional GO for R&D, NO-GO for decision use.",
      clients: ["R&D on SPE benchmark decks"],
      evidence: [{ k: "SPE1 vs OPM Flow, FOPT", v: "0.4 %", src: "R&D" }, { k: "SPE9 oil vs OPM Flow", v: "< 0.5 %", src: "R&D" }, { k: "Tests", v: "164", src: "R&D" }],
      stack: ["Python", "NumPy", "SciPy", "CuPy · JAX backends", "Docker", "MCP"]
    },
    {
      id: "headwaters", name: "HEADWATERS · Aurelia Studio", backronym: "Physics-informed synthetic field data engine",
      category: "Data factory", status: "BUILT", art: "layers", accent: "amber",
      claim: "One month of simulation becomes a limitless, audit-ready training catalogue.",
      what: "Five layers manufacture realistic field data without touching a client record: a full-physics simulation graph, a scenario and uncertainty sampler, a neural surrogate operator, a physics-guardrail realism layer and an export bundle. The curated Aurelia Noord field is the ground truth under every demo and hackathon on this page.",
      engines: ["OPM Flow runs containerised and orchestrated as a simulation graph", "Scenario and uncertainty sampler over geology, fluids and schedule", "PCA-GP surrogate ensemble, five to six orders of magnitude faster than simulation", "Realism layer: noise, outages, sensor drift, physics guardrails", "Aurelia Noord sector: 35 wells, 196 monthly steps, 2010 to 2026", "Aurelia full field: 160 × 160 × 24 corner-point grid, 95 wells, 5 sectors", "Studio: FastAPI, React 19, react-three-fiber 3D, confirmation-based agent"],
      value: "Zero confidentiality risk in front of vendors and clients. Every other product on this page trains and demos on the same physics-consistent truth.",
      clients: ["RM-AI hackathon for a Middle East client", "Every internal demo and proof of concept"],
      evidence: [{ k: "Surrogate speed-up", v: "10⁵ to 10⁶", src: "R&D" }, { k: "Sector wells", v: "27 P · 8 I", src: "R&D" }, { k: "Full-field cells", v: "614,400", src: "R&D" }],
      stack: ["Python", "OPM Flow", "Docker", "scikit-learn", "FastAPI", "React 19", "Three.js"]
    },
    {
      id: "spectre", name: "SPECTRE", backronym: "Scenario manager: design → simulate → surrogate → optimise · repo codename HELIX",
      category: "Scenario and UQ", status: "PROTOTYPE", art: "lattice", accent: "blue",
      claim: "Assisted history matching and probabilistic FDP as one closed loop that searches the surrogate, not the simulator.",
      what: "A design-of-experiments to optimisation workbench for simulation at scale. Uncertainty matrices become sampled scenarios, batch reservoir simulation runs in containers, KPIs are extracted, a proxy is trained and the optimiser searches over it with approvals at each loop.",
      engines: ["LHS, Sobol and Plackett-Burman sampling from an uncertainty matrix with correlations", "Simulation manager with HPC and cloud job lifecycle", "Batch OPM Flow in Docker and Rancher, KPI extraction from SMSPEC/UNSMRY", "Proxy training with active-learning hooks", "Local, global and Bayesian optimisation over the surrogate", "Approval loop with start, state, stream and approve endpoints", "Temporal-style durable workflows; Streamlit, FastAPI and a Next.js cockpit"],
      value: "The reusable pattern behind agentic proxy modelling and field development optimisation: well count, well location and control under constraints, with P10/P50/P90 on every answer.",
      clients: ["ADNOC · AIQ: agentic proxy modelling and FDP optimisation", "ADNOC EnergyAI: DoE-based uncertainty and multi-constraint optimisation"],
      evidence: [{ k: "Versions", v: "v01 to v07", src: "R&D" }, { k: "Reference deck", v: "SPE3", src: "R&D" }],
      stack: ["Python", "FastAPI", "Streamlit", "Next.js", "OPM Flow", "Docker"]
    },
    {
      id: "ltro", name: "LtRO · IVD", backronym: "Integrated Visualisation and Diagnostics for waterflood surveillance",
      category: "Diagnostics", status: "MVP", art: "satmap", accent: "water",
      claim: "A waterflood diagnosed with every number traced to a tool call.",
      what: "A Shell-aligned prototype that re-expresses a synthetic field in the operator's own input tables. A copilot plans at most five tool calls, executes deterministic diagnostics and verifies that every number in the answer came from a tool. An evaluation set with a sealed blind test scores it.",
      engines: ["Voidage replacement, throughput, recovery factor, PI, II and Hall plots", "Material-balance tank flux, drive indices and match quality across variants", "CRM-lite connectivity preview and 4D saturation vintages", "LangGraph copilot: guard → scope → plan → execute → retrieve → synthesise → verify", "Lineage and graph routes; deck.gl map; Recharts", "30-question evaluation set with a sealed blind test"],
      value: "Numbers only from tools, zero LLM tokens on known questions, and a tier badge on every feature so scope stays honest.",
      clients: ["Shell · with Databricks"],
      evidence: [{ k: "Tests", v: "42", src: "R&D" }, { k: "Evaluation questions", v: "30", src: "R&D" }, { k: "Planner budget", v: "≤ 5 calls", src: "R&D" }],
      stack: ["Python", "FastAPI", "LangGraph", "React", "deck.gl", "Databricks Lakebase"]
    },
    {
      id: "wrfm", name: "WRFM Diagnostic Master Skill", backronym: "Shell × Databricks agentic well review",
      category: "Agentic well review", status: "POC", art: "tree", accent: "amber",
      claim: "A deterministic diagnostic skill that a Genie agent can run on a deep-water waterflood.",
      what: "Led the proof of concept from problem framing through Genie implementation to subject-matter validation. The skill packages a cause taxonomy for well under-performance, a master decision tree and a remedial-action library as Databricks Genie skills.",
      engines: ["Well under-performance cause taxonomy", "Master decision tree engine", "Remedial-action library", "Databricks Genie skills with a domain recap guide"],
      value: "An agentic well review that reaches the same answer a senior engineer would, with the path written down.",
      clients: ["Shell · Gulf of America deep-water asset", "Databricks"],
      evidence: [{ k: "Skill version", v: "v1.0", src: "R&D" }],
      stack: ["Databricks Genie", "Python", "SQL"]
    },
    {
      id: "energyai", name: "Reservoir-state surrogates", backronym: "ADNOC EnergyAI workflows",
      category: "Client build", status: "BUILT", art: "wave", accent: "teal",
      claim: "Water cut, GOR, saturation and pressure as reduced-order physics-informed surrogates, ready for near-real-time optimisation.",
      what: "For one of the most ambitious digitalisation programmes in the industry, led the design and build of agentic workflows for automated dynamic-model construction, multi-source data ingestion with QA/QC, DoE-based uncertainty and multi-constraint field development optimisation.",
      engines: ["Automated dynamic-model construction", "Static and dynamic data ingestion with curation and QA/QC", "Physics-informed reduced-order surrogates of reservoir state", "DoE-based uncertainty quantification", "Multi-constraint FDP optimisation under reservoir-management policies"],
      value: "Forecasting and constraint-aware WRFM optimisation beyond autoregressive machine learning.",
      clients: ["ADNOC EnergyAI · senior advisor, two major use cases"],
      evidence: [{ k: "Use cases led", v: "2", src: "CV" }],
      stack: ["Python", "PyTorch", "Gaussian processes", "Agents"]
    },
    {
      id: "aurora", name: "AURORA", backronym: "Adaptive Unified Reservoir-to-Operations Reasoning Architecture",
      category: "Platform", status: "DESIGN", art: "constellation", accent: "violet",
      claim: "One universe for every engine: seismic to business planning, any fidelity, every answer with uncertainty.",
      what: "The platform layer the accelerators plug into. A knowledge graph holds fields, data, models, engines, workflows, decisions and provenance. Each engineer picks the fidelity that answers the question: analytical, data-driven, reduced-order or full physics. Phase 0 is complete and the build waits on an approval gate.",
      engines: ["Knowledge-graph universe with provenance", "Multi-field context: cluster → field → sector", "Connected-app contract across six existing tool registries", "Fidelity ladders per capability", "Governed business workflows: ARPR, reserves, business planning"],
      value: "Retires the integration debt of six registries and six agent rosters with one contract.",
      clients: ["Internal platform, design phase"],
      evidence: [{ k: "Review findings", v: "16", src: "R&D" }, { k: "Go/no-go conditions", v: "4", src: "R&D" }],
      stack: ["Design docs", "ADRs", "Wayfinder decision map"]
    }
  ],

  flow: [
    { id: "headwaters", label: "HEADWATERS", sub: "generate physics-true data" },
    { id: "aether", label: "AETHER · SPECTRE", sub: "simulate and design" },
    { id: "stpf", label: "STPF", sub: "forecast with ranges" },
    { id: "prism", label: "PRISM", sub: "ask what-if" },
    { id: "wtip", label: "WTIP · LtRO", sub: "monitor and diagnose" },
    { id: "aurora", label: "AURORA", sub: "decide, governed" }
  ],

  ip: [
    { n: 1, t: "Hybrid DCA + LSTM + XGBoost blend", d: "Horizon-aware weights fuse decline physics, deep sequence learning and gradient boosting." },
    { n: 2, t: "Conformal P10/P50/P90", d: "Distribution-free, per well and per time window, with finite-sample coverage. Replaces Gaussian-residual heuristics." },
    { n: 3, t: "Cross-well shared representation", d: "One global model with learned well embeddings. Data-poor wells inherit priors from their neighbours." },
    { n: 4, t: "Physics-informed feature stack", d: "96 features carry lags, regimes, inter-stream coupling and injection context into the model." },
    { n: 5, t: "Conservation-law post-processing", d: "Mass balance, water-cut bounds and monotonicity guards on every output." },
    { n: 6, t: "L1 CRM connectivity", d: "Capacitance-resistance inference of injector-producer links from rate and pressure." },
    { n: 7, t: "L2 CRMP causal what-if", d: "Fractional-flow water cut answers operational questions that extrapolation cannot." },
    { n: 8, t: "L3 UDE hybrid", d: "Residual physics learned on top of the analytical core." },
    { n: 9, t: "L4 time-lapse streamlines", d: "Connectivity as a time-varying field over 58 rolling windows." },
    { n: 10, t: "SBHP Neural-ODE pressure engine", d: "IPR inversion, deconvolution, GP fusion and a Neural-ODE in one four-stage architecture. Paper in preparation." },
    { n: 11, t: "Provenance-native architecture", d: "Run IDs, consumer registry and hand-off payloads. Any reserves number traces to its forecast snapshot." },
    { n: 12, t: "Agentic orchestration", d: "LangGraph agent, natural-language planner, 14-stage pipeline, human-in-the-loop." },
    { n: 13, t: "Research-to-production parity", d: "One configuration object; the same pipeline in the notebook and the service." },
    { n: 14, t: "Sparse forward-mode AD simulator", d: "AETHER's residual code is its Jacobian code, exact to 1e-8 against finite differences." },
    { n: 15, t: "Circuit-breaker service contract", d: "PRISM degrades to frozen fixtures, declares it, and propagates schema drift instead of hiding it." }
  ],

  doctrine: [
    { t: "Hybrid first", d: "When physics and data both exist, the model is physics plus a learned residual, or machine learning under physical constraints." },
    { t: "Uncertainty by default", d: "Every forecast and decision artefact carries P10/P50/P90 or an explicit reason it does not." },
    { t: "Multi-scenario before deterministic", d: "A single number is a draft. A range with its drivers is a deliverable." },
    { t: "Provenance native", d: "Every number traces to a tool call, a run ID or a measured record. Agents draft and flag; people decide." },
    { t: "Synthetic ground truth", d: "A physics-consistent field that carries no client data, so the work can be shown to anyone." }
  ],

  papers: ["171882", "172993", "174680", "179758", "179802", "181582", "188408", "190431", "200207", "200051", "200238", "225304", "225305"],
  paperVenues: "ADIPEC · ATCE · RCSC · SPE EOR and OGWA · Asia Pacific EOR · Large-Scale Computing and Big Data · OPES · IPTC",
  patent: "One international patent granted, others in progress",
  inPrep: ["CONFLUX: agentic calibrated foresight (SPE/IPTC abstract)", "Synthetic reservoirs at scale (SPE/IPTC abstract)", "SBHP Neural-ODE pressure engine (paper)"],

  clients: [
    { group: "Operators", items: [
      { name: "ADNOC", what: "EnergyAI senior advisor, two major use cases. AIQ: agentic reservoir monitoring, proxy modelling and FDP optimisation." },
      { name: "Shell", what: "Employer for 17 years. 2025 to 2026: led the Databricks WRFM production-optimisation proof of concept." },
      { name: "TotalEnergies", what: "FDP optimisation and production forecasting platforms." },
      { name: "North Oil Company Qatar", what: "Well Test Intelligence Platform for an offshore asset." },
      { name: "KOC", what: "WRFM.AI presales and technical advisory." },
      { name: "Petroleum Development Oman", what: "Cross-posted from Shell for eight years: EOR, thermal, waterflood, FDP." }
    ]},
    { group: "Service and technology", items: [
      { name: "SLB", what: "Data-driven and hybrid pressure and saturation models; formal knowledge transfer." },
      { name: "Baker Hughes", what: "Production forecasting, real-time causal what-if, integration with the Leucipa platform." }
    ]},
    { group: "Platforms and hyperscalers", items: [
      { name: "Databricks", what: "Genie-based WRFM diagnostic skills; Shell proof-of-concept platform." },
      { name: "Microsoft", what: "Energy leadership note; hybrid surrogate trained on a 280-run ensemble." },
      { name: "AWS", what: "Partner engagement on agentic subsurface workloads." }
    ]}
  ],

  /* Career. Dates ISO. lane: role · education · focus */
  timeline: [
    { id: "t-iit", lane: "education", start: "2004-08", end: "2008-06", org: "IIT (ISM) Dhanbad", title: "B.Tech. Petroleum Engineering", place: "India", detail: "First class with distinction. University topper. Three gold medals." },
    { id: "t-stcb1", lane: "role", start: "2008-09", end: "2009-11", org: "Shell Technology Centre Bangalore", title: "Reservoir Engineer", place: "Bangalore, India", detail: "Integrated FDP behind Shell's floating-LNG concept offshore Australia against the JV's onshore proposal. Fully compositional radial condensate-banking models, well-type selection, streamline simulation, network modelling." },
    { id: "t-salym", lane: "role", start: "2009-12", end: "2010-09", org: "Salym Petroleum Development (Shell JV)", title: "Wells and Reservoir Surveillance Lead", place: "Salym, Siberia, Russia", detail: "On-site surveillance lead for the whole field: strategy, execution, interpretation. Led production optimisation and the ESP-900 project. Workovers, completions, NPT reduction." },
    { id: "t-stcb2", lane: "role", start: "2010-09", end: "2011-09", org: "Shell Technology Centre Bangalore", title: "Reservoir Engineer · Project Lead", place: "Bangalore, India", detail: "Brought DoE-based stochastic uncertainty into FDP practice: a first-of-its-kind model with 100+ uncertainties history-matching 70 years and 250 wells. IPSM models for a UK North Sea development." },
    { id: "t-rijswijk1", lane: "role", start: "2011-10", end: "2013-05", org: "Shell Global Solutions International", title: "Reservoir Engineer Research", place: "Rijswijk, The Netherlands", detail: "Novel EOR technologies and nested multi-scale simulation workflows. Chemical formulations, rock-fluid interaction, phase behaviour. Benchmarked internal against external simulators." },
    { id: "t-sarawak", lane: "role", start: "2013-06", end: "2013-12", org: "Shell Sarawak", title: "Reservoir Engineer · SME", place: "Miri, Malaysia", detail: "Forward and backward simulation and PTA for horizontal injectors with dynamic fractures. Root-caused a fast-declining offshore asset with smart completions and redesigned the waterflood operating envelope." },
    { id: "t-rijswijk2", lane: "role", start: "2014-01", end: "2014-08", org: "Shell Global Solutions International", title: "Reservoir Engineer Research", place: "Rijswijk, The Netherlands", detail: "FDP and pilot models for waterflood and EOR in South-East Asia and the Middle East." },
    { id: "t-sdo", lane: "role", start: "2014-08", end: "2019-03", org: "Shell Development Oman", title: "Lead Reservoir Engineer · MENA IRM and chemical EOR SME", place: "Muscat, Oman", detail: "Took three EOR projects from laboratory concept to field operation in the Nimr and Marmul clusters. Full-field history-matched waterflood and polymer models and re-FDPs for mature assets. University R&D programmes and in-country value for the Omani government. Directorate's Award for Excellence." },
    { id: "t-mba", lane: "education", start: "2017-09", end: "2020-06", org: "University of Bradford", title: "MBA", place: "UK", detail: "Strategy, finance, leadership." },
    { id: "t-pdo", lane: "role", start: "2019-03", end: "2023-02", org: "Petroleum Development Oman (Shell cross-posting)", title: "Front-End Development Manager · SME · Technical Assurer", place: "Muscat, Oman", detail: "Led 15+ engineers to mature a >US$300M ultra-heavy-oil thermal EOR project through stage gates. First fully endorsed full-field history-matched thermal model in a decade, which enabled SEC reserves booking and a >30 % portfolio upgrade in two years. Chairman's Award for Excellence 2020, E2E Value Creation Award 2021." },
    { id: "t-utaustin", lane: "education", start: "2021-06", end: "2022-06", org: "McCombs School of Business, UT Austin", title: "Post-Graduate Program in Data Science and Business Analytics", place: "USA", detail: "Supervised and unsupervised learning, time series, analytics for decisions." },
    { id: "t-gpo", lane: "role", start: "2023-02", end: "2025-03", org: "Shell Global Solutions International", title: "Global Product Owner, AI/ML Simulation Platforms · Senior Reservoir Engineer Research", place: "The Hague, The Netherlands", detail: "Owned Shell's AI/ML reservoir-modelling and scenario-planning platform end to end. Scaled from 1 to 11+ live deployments across four continents in one year. Product owner of reduced-order surrogate models that cut modelling cycle time by up to 70 %. 4D simulation-to-seismic history match that moved a UK North Sea JV to its preferred concept. CO2 plume characterisation for Middle East CCS." },
    { id: "t-boulder", lane: "education", start: "2024-01", end: "2025-06", org: "University of Colorado Boulder", title: "Advanced Computer Science and AI", place: "USA", detail: "Supervised, unsupervised, deep and reinforcement learning. Optimisation. Advanced algorithms." },
    { id: "t-epam", lane: "role", start: "2025-04", end: "2026-12", org: "EPAM Systems", title: "Principal, Energy Consulting", place: "Amsterdam, The Netherlands", detail: "Built and shipped 10+ FDP and WRFM accelerators as sole author, seven at production grade, all API-first, uncertainty-quantified and callable by other agents. Senior advisor on ADNOC EnergyAI. Led the Shell × Databricks WRFM proof of concept. Led the data and delivery track of a multi-squad agentic hackathon. EPAM Value Creator 2025.", current: true },
    { id: "t-genai", lane: "education", start: "2025-03", end: "2025-09", org: "Generative AI certification", title: "LLM application design, RAG and agent patterns", place: "", detail: "" },
    { id: "t-anthropic", lane: "education", start: "2026-01", end: "2026-09", org: "Anthropic Education", title: "Claude Code in Action · Claude Skills · agentic coding and MCP", place: "", detail: "" }
  ],
  focusPhases: [
    { start: "2008-09", end: "2019-03", label: "Reservoir engineering and EOR", tone: "re" },
    { start: "2019-03", end: "2023-02", label: "Project leadership and assurance", tone: "mba" },
    { start: "2021-06", end: "2023-02", label: "Data science", tone: "ds" },
    { start: "2023-02", end: "2025-04", label: "AI product ownership", tone: "hyb" },
    { start: "2025-04", end: "2026-12", label: "Agentic hybrid systems, written by hand", tone: "swe" }
  ],

  education: [
    { org: "Indian Institute of Technology (ISM) Dhanbad", deg: "B.Tech., Petroleum Engineering", years: "2004 to 2008", note: "First class with distinction · university topper · 3 gold medals" },
    { org: "University of Bradford", deg: "MBA", years: "2017 to 2020", note: "Strategy, finance, leadership" },
    { org: "McCombs School of Business, UT Austin", deg: "Post-Graduate Program in Data Science and Business Analytics", years: "2021 to 2022", note: "" },
    { org: "University of Colorado Boulder", deg: "Advanced Computer Science and AI", years: "2024 to 2025", note: "Supervised, unsupervised, deep and reinforcement learning · optimisation · algorithms" }
  ],
  certifications: [
    { org: "Shell", name: "Front-End Development Manager (FEDM)", year: "2019" },
    { org: "Generative AI", name: "LLM application design, RAG and agent patterns", year: "2025" },
    { org: "Anthropic Education", name: "Claude Code in Action · Claude Skills · agentic coding · MCP", year: "2026" }
  ],
  awards: [
    { name: "EPAM Value Creator, Impact on Clients and Technology", year: "2025" },
    { name: "Shell Chairman's Award for Excellence", year: "2020" },
    { name: "Shell E2E Value Creation Category Award", year: "2021" },
    { name: "Directorate's Award for Excellence, Petroleum Development Oman", year: "" },
    { name: "10+ Special Recognition Awards across Shell businesses and JVs", year: "" },
    { name: "Shell Performance Shares, several cycles", year: "" }
  ],

  /* Scripted navigator. No model behind it. */
  faq: [
    { keys: ["value", "portfolio", "worth", "roi"], a: "The portfolio chains into one loop: HEADWATERS makes physics-true data, AETHER and SPECTRE simulate and design, STPF forecasts with calibrated ranges, PRISM answers what-if, WTIP and LtRO monitor and diagnose, AURORA governs the decision. Each stage ships on its own. Stated targets: 50 to 75 % less well-test monitoring time (SoW), modelling cycle time cut by up to 70 % with surrogates (Shell, CV).", ref: "portfolio" },
    { keys: ["client", "customer", "who has seen", "partner"], a: "Operators: ADNOC, Shell, TotalEnergies, North Oil Company Qatar, KOC, Petroleum Development Oman. Service and technology: SLB, Baker Hughes. Platforms: Databricks, Microsoft, AWS. Names mark engagements, not endorsements.", ref: "clients" },
    { keys: ["uncertain", "p10", "p50", "p90", "conformal", "range"], a: "Every forecast carries P10/P50/P90. STPF uses distribution-free conformal prediction per well and per time window, so coverage holds in finite samples, plus Bayesian state-space bands. Conservation-law post-processing checks each output against mass balance and water-cut bounds.", ref: "stpf" },
    { keys: ["stpf", "forecast", "conflux"], a: "STPF blends decline physics, a cross-well LSTM and XGBoost with horizon-aware weights, then wraps the result in conformal P10/P50/P90. It runs as a FastAPI service with 9 endpoints and an MCP tool server. Internal R&D on Aurelia Noord: WCT MAPE 8.3 %, GOR MAPE 5.8 %, 27 of 27 producers auto-fitted.", ref: "stpf" },
    { keys: ["wellpulse", "wtip", "well test", "alarm", "surveillance"], a: "WTIP runs 12 domain-grounded agents over well-test data: anomaly rules as data, Isolation Forest, PCA T²/SPE, change points, Chan diagnostics and stimulation-gain quantification. Each alarm has a human diagnosis, a machine reasoning chain and a rank. People endorse or override. Stated SoW target: 50 to 75 % less monitoring time.", ref: "wtip" },
    { keys: ["aether", "simulator", "verified", "benchmark", "spe1"], a: "AETHER is a fully implicit black-oil simulator with sparse forward-mode AD, a fidelity ladder F0 to F4 and an EOS compositional engine. Verification: AD exact to 1e-8, SPE1 FOPT within 0.4 % of OPM Flow, SPE9 oil within 0.5 %, 164 tests. Review board verdict: conditional GO for R&D, NO-GO for decision use.", ref: "aether" },
    { keys: ["prism", "crm", "what-if", "connectivity", "streamline"], a: "PRISM infers injector-producer connectivity (CRM), answers causal what-ifs (CRMP with fractional flow), learns residual physics (UDE) and tracks time-lapse streamlines. On Aurelia Noord it found 22 of 56 links that a nearest-neighbour rule misses.", ref: "prism" },
    { keys: ["stack", "technology", "language", "framework", "tools"], a: "Python typed and packaged, PyTorch, XGBoost, Gaussian processes, FastAPI, React and Next.js, Streamlit, Three.js and deck.gl, Docker, Prefect, LangGraph, MCP servers, Databricks Genie, Azure and AWS. Simulators: CMG, OPM Flow, tNavigator, Eclipse, Shell in-house.", ref: "capabilities" },
    { keys: ["work", "career", "history", "shell", "where"], a: "Shell for 17 years: Bangalore, Siberia, Rijswijk, Sarawak, Oman (eight years, including a Front-End Development Manager role on a >US$300M thermal EOR project) and The Hague as Global Product Owner of the AI/ML simulation platform. Since April 2025, Principal in EPAM's energy consulting practice.", ref: "timeline" },
    { keys: ["degree", "education", "certif", "mba", "iit", "study"], a: "B.Tech. Petroleum Engineering, IIT (ISM), university topper. MBA, University of Bradford. Post-graduate in data science, UT Austin McCombs. Advanced CS and AI, CU Boulder. Shell FEDM certification. Generative AI and Anthropic developer courses.", ref: "education" },
    { keys: ["contact", "reach", "email", "touch", "hire", "linkedin"], a: "Email aaedu.10@gmail.com or connect on LinkedIn at linkedin.com/in/adi-anand. Based in The Hague.", ref: "contact" },
    { keys: ["paper", "publication", "patent", "spe"], a: "13 SPE papers across ADIPEC, ATCE, IPTC and the EOR conferences, one international patent granted, and three pieces in preparation: CONFLUX, Synthetic reservoirs at scale, and the SBHP Neural-ODE engine.", ref: "research" },
    { keys: ["synthetic", "aurelia", "data", "confidential"], a: "Aurelia Noord is a synthetic field made by HEADWATERS: 35 wells over 196 monthly steps in the sector model, 95 wells on a 160 × 160 × 24 grid in the full field. It carries no client data, which is why every demo on this page can be shown to anyone.", ref: "headwaters" }
  ],

  tour: [
    { target: "#hero", title: "Start here", body: "Pick who you are. The persona changes the suggestions and the order of the page, never the facts." },
    { target: "#fusion", title: "Where the disciplines meet", body: "Reservoir physics, software, data science and business. The bars are self-assessed and the evidence sits under each one." },
    { target: "#portfolio", title: "The products", body: "Each card is a system that runs. Click one for engines, value, clients and the evidence behind each number." },
    { target: "#timeline", title: "Nineteen years in one dock", body: "Drag the cursor or press Replay history. Click any block for the detail." },
    { target: "#contact", title: "Get in touch", body: "Email or LinkedIn. The orb bottom-right answers scripted questions from this page." }
  ]
};
