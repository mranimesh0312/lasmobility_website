/**
 * The roles on /careers.
 *
 * Titles, teams, locations and job descriptions are the business's own content,
 * carried over from the old careers page with the wording unchanged, except
 * where a line made a claim about the company that nothing backs (countries,
 * customers, volumes, compliance): those words were cut, and only those. Four
 * phrases the site's writing rules rule out were also replaced ("robust",
 * "seamless" twice, "digital transformation agendas").
 * Whether each role is open today, and where it is based, is still to be
 * confirmed by the business; the page says so with a [NEED] marker.
 *
 * `title` is sent to /api/apply as `jobTitle`, so it must not be edited here
 * without a reason: the hiring team reads it in the email they receive.
 */

export type TeamId =
  | "engineering"
  | "sales"
  | "infrastructure"
  | "product"
  | "customer-success"
  | "human-resources"
  | "operations"
  | "key-accounts"
  | "finance";

export interface Team {
  id: TeamId;
  /** As printed on the page. */
  name: string;
}

/** In the order the teams first appear in the list. */
export const TEAMS: Team[] = [
  { id: "engineering", name: "Engineering" },
  { id: "sales", name: "Sales" },
  { id: "infrastructure", name: "Infrastructure" },
  { id: "product", name: "Product" },
  { id: "customer-success", name: "Customer success" },
  { id: "human-resources", name: "Human resources" },
  { id: "operations", name: "Operations" },
  { id: "key-accounts", name: "Key accounts" },
  { id: "finance", name: "Accounts and finance" },
];

export interface Role {
  /** Used in the page address: /careers#role-<id>. */
  id: string;
  title: string;
  team: TeamId;
  location: string;
  type: string;
  experience: string;
  overview: string;
  responsibilities: string[];
  required: string[];
  preferred: string[];
}

export const ROLES: Role[] = [
  {
    id: "sde-ui-ux",
    title: "Software Developer — UI/UX",
    team: "engineering",
    location: "Bangalore / Remote",
    type: "Full-time",
    experience: "3–6 years",
    overview:
      "Build pixel-perfect, accessible, performant UIs for our fleet intelligence platform. You will own the design system, set the bar for component quality, and work directly with product and design to translate Figma mocks into production-grade React components.",
    responsibilities: [
      "Own and evolve the component library and design system tokens",
      "Translate complex Figma designs into responsive, accessible React components",
      "Build and maintain real-time dashboard UIs handling live GPS telemetry streams",
      "Conduct performance audits and implement optimisations (code splitting, lazy loading, Core Web Vitals)",
      "Ensure cross-browser compatibility across Chrome, Safari, Firefox, and Edge",
      "Define and run A/B experiments to validate UX improvements with data",
      "Collaborate closely with backend engineers on API contract design and integration",
      "Champion WCAG 2.1 AA accessibility standards across all surfaces",
    ],
    required: [
      "React and Next.js (App Router)",
      "TypeScript — strict mode, no implicit any",
      "Tailwind CSS or CSS-in-JS (Emotion / styled-components)",
      "Figma design handoff and design token workflows",
      "Accessibility fundamentals (WCAG, ARIA, screen-reader testing)",
      "Component-driven development and design system principles",
    ],
    preferred: [
      "Framer Motion for production animation",
      "Data visualisation: D3.js, Recharts, or Victory",
      "Mobile-first responsive design at scale",
      "Experience with Storybook or similar component catalogues",
      "Web performance profiling (Lighthouse, Chrome DevTools)",
    ],
  },
  {
    id: "sde-fullstack",
    title: "Software Developer — Full-Stack",
    team: "engineering",
    location: "Bangalore / Remote",
    type: "Full-time",
    experience: "4–8 years",
    overview:
      "Own end-to-end features across our Next.js frontend and Node.js/Go backend, integrating real-time GPS data, AI services, and third-party fleet APIs. You will design APIs, write server-side logic, and ship full features from database schema to polished UI.",
    responsibilities: [
      "Design and implement REST and GraphQL APIs consumed by web and mobile clients",
      "Build real-time WebSocket pipelines for live vehicle telemetry feeds",
      "Optimise PostgreSQL and Redis queries",
      "Define CI/CD pipelines in GitHub Actions and own the deployment process",
      "Conduct thorough code reviews and contribute to architecture decision records",
      "Integrate third-party fleet APIs (telematics providers, mapping services)",
      "Write comprehensive unit and integration test suites (Jest, Vitest)",
      "Lead system design discussions for new platform capabilities",
    ],
    required: [
      "React/Next.js on the frontend (App Router experience a plus)",
      "Node.js or Go for backend services",
      "PostgreSQL — schema design, indexing, query optimisation",
      "REST and GraphQL API design",
      "Docker for local development and production containers",
      "Git-based collaboration (branching strategies, PR hygiene)",
    ],
    preferred: [
      "Apache Kafka or NATS for event-driven messaging",
      "Redis for caching and pub/sub",
      "Kubernetes for orchestration",
      "IoT/GPS integration experience (MQTT, NMEA, OBD-II)",
      "Experience with time-series databases (TimescaleDB, InfluxDB)",
    ],
  },
  {
    id: "sde-golang",
    title: "Software Developer — GoLang",
    team: "engineering",
    location: "Bangalore / Remote",
    type: "Full-time",
    experience: "3–7 years",
    overview:
      "Build the high-throughput backend services that power real-time alerting and serve our AI analytics pipeline. You will design mission-critical microservices where correctness and performance are non-negotiable.",
    responsibilities: [
      "Design and implement high-throughput microservices in Go",
      "Build event-driven architectures using Kafka or NATS for telemetry ingestion",
      "Expose gRPC and REST APIs consumed by frontend, mobile, and partner systems",
      "Develop telemetry ingestion pipelines capable of handling burst traffic at scale",
      "Instrument services with Prometheus metrics and Grafana dashboards",
      "Profile CPU and memory bottlenecks and implement targeted optimisations",
      "Write production-grade tests including race-condition and load tests",
      "Contribute to on-call rotation and post-incident reviews",
    ],
    required: [
      "Go — 3+ years of professional production experience",
      "PostgreSQL and TimescaleDB for time-series telemetry storage",
      "Message queues: Kafka or NATS",
      "Docker and Kubernetes for containerised deployments",
      "REST and gRPC API design",
      "Linux proficiency (systemd, networking fundamentals)",
    ],
    preferred: [
      "Real-time systems design (low-latency, high-throughput)",
      "IoT protocols: MQTT, CoAP, NMEA parsing",
      "Cloud-native: AWS EKS or GCP GKE",
      "Distributed systems patterns (sagas, outbox, CQRS)",
      "OpenTelemetry for distributed tracing",
    ],
  },
  {
    id: "sales-apac",
    title: "Sales Executive — APAC",
    team: "sales",
    location: "Singapore / Remote",
    type: "Full-time",
    experience: "4–8 years",
    overview:
      "Own new business development and strategic account expansion across Southeast Asia, Australia, and East Asia for our fleet intelligence SaaS platform. You will build a territory from prospecting through close, managing complex multi-stakeholder deals with logistics and transport operators.",
    responsibilities: [
      "Own the full sales cycle: prospecting, qualification, demo, proposal, negotiation, and close",
      "Conduct compelling product demonstrations tailored to fleet operator pain points",
      "Develop and manage a healthy pipeline in CRM (HubSpot/Salesforce) with disciplined forecasting",
      "Build strategic relationships with regional system integrators and channel partners",
      "Achieve and exceed quarterly new ARR and expansion targets",
      "Represent LAS Mobility at regional trade shows, fleet conferences, and industry events",
      "Collaborate with Customer Success to ensure smooth handoffs and healthy retention",
      "Provide structured market feedback to Product on regional competitive dynamics",
    ],
    required: [
      "4+ years of B2B SaaS sales — demonstrated quota attainment",
      "Experience selling into fleet, logistics, transport, or supply chain verticals preferred",
      "CRM proficiency: HubSpot or Salesforce pipeline management",
      "Strong English communication — written, verbal, and presentation",
      "Ability to manage complex, multi-stakeholder enterprise sales cycles",
    ],
    preferred: [
      "Fleet management, telematics, or supply chain SaaS background",
      "Mandarin, Bahasa Indonesia, or Bahasa Malaysia as an additional language",
      "Experience selling to enterprise and mid-market in SEA, ANZ, or East Asia",
      "SaaS pricing and packaging negotiation experience",
    ],
  },
  {
    id: "sales-mena",
    title: "Sales Executive — MENA",
    team: "sales",
    location: "Dubai / Remote",
    type: "Full-time",
    experience: "4–8 years",
    overview:
      "Drive revenue growth across the Middle East and North Africa by selling LAS Mobility's fleet intelligence platform to logistics operators, government fleets, and enterprise transport organisations. You will navigate complex enterprise and government procurement processes while building a scalable partner ecosystem.",
    responsibilities: [
      "Lead enterprise deal cycles from prospecting through to signed contracts",
      "Engage C-suite and senior procurement stakeholders across private and public sector accounts",
      "Respond to RFPs and government tenders with compelling technical and commercial proposals",
      "Maintain accurate pipeline reporting and forecasting in CRM",
      "Build and develop a partner network of regional system integrators and value-added resellers",
      "Collaborate with implementation and CS teams to ensure smooth customer onboarding",
      "Represent LAS Mobility at GITEX, Seatrade, and other regional industry events",
      "Provide competitive intelligence and market feedback to leadership",
    ],
    required: [
      "4+ years of enterprise SaaS sales with proven quota attainment",
      "Strong MENA market knowledge — cultural fluency and regional business practices",
      "Arabic or exceptional English communication skills (C2 level)",
      "Experience managing government and public sector procurement cycles",
      "CRM pipeline management and accurate forecasting",
    ],
    preferred: [
      "Fleet, telematics, or logistics technology background",
      "Public sector / government fleet sales in UAE, KSA, Qatar, or Egypt",
      "Existing network within MENA logistics and transport associations",
      "Experience with RFP/RFQ response writing",
    ],
  },
  {
    id: "devops",
    title: "DevOps / Platform Engineer",
    team: "infrastructure",
    location: "Remote",
    type: "Full-time",
    experience: "3–6 years",
    overview:
      "Own our cloud infrastructure, CI/CD pipelines, and platform reliability. You will ensure the platform scales gracefully under load, recovers automatically from failure, and costs less than yesterday.",
    responsibilities: [
      "Manage and evolve Kubernetes clusters (EKS/GKE) for production and staging environments",
      "Author and maintain Terraform IaC for all cloud resources",
      "Design and improve CI/CD pipelines in GitHub Actions — build, test, scan, deploy",
      "Configure and own the observability stack: Prometheus, Grafana, alerting, PagerDuty",
      "Implement security hardening: network policies, RBAC, secrets management (Vault/SSM)",
      "Drive cloud cost optimisation — rightsizing, spot instances, reserved capacity",
      "Respond to on-call incidents, conduct root-cause analyses, and eliminate toil",
    ],
    required: [
      "Kubernetes — cluster management, RBAC, networking, storage",
      "Terraform for infrastructure-as-code",
      "AWS or GCP (EKS, RDS, S3, VPC, IAM)",
      "Docker — multi-stage builds, image optimisation",
      "CI/CD pipelines (GitHub Actions, GitLab CI, or CircleCI)",
      "Linux administration and shell scripting",
    ],
    preferred: [
      "Helm chart development",
      "ArgoCD or Flux for GitOps deployments",
      "EKS / GKE production experience",
      "Full observability stack: OpenTelemetry, Jaeger, Grafana Loki",
    ],
  },
  {
    id: "product-manager",
    title: "Product Manager",
    team: "product",
    location: "Bangalore / Remote",
    type: "Full-time",
    experience: "4–7 years",
    overview:
      "Own the product roadmap for our fleet intelligence platform, working closely with engineering, sales, and customer success to ship features that operators love. You will be the connective tissue between customer insight and production code — setting context, unblocking teams, and measuring outcomes.",
    responsibilities: [
      "Conduct discovery interviews with fleet operators to surface unmet needs",
      "Write clear, actionable PRDs and acceptance criteria that engineers can build against",
      "Prioritise the roadmap using a mix of customer value, business impact, and technical feasibility",
      "Run sprint planning, grooming, and retrospectives with engineering pods",
      "Define and track KPIs for every feature shipped — adoption, retention, error rates",
      "Lead competitive analysis and maintain a view of the fleet tech landscape",
      "Coordinate go-to-market plans with Sales, CS, and Marketing for major launches",
      "Serve as the voice of the customer in architecture and design reviews",
    ],
    required: [
      "4+ years of product management at a SaaS company",
      "Data-driven decision making — comfortable with analytics tools and SQL",
      "Exceptional written and verbal communication for PRDs, roadmaps, and stakeholder updates",
      "Proven track record of collaborating with engineering teams to ship on schedule",
      "Experience translating qualitative research into quantitative product requirements",
    ],
    preferred: [
      "Fleet, logistics, IoT, or transport domain knowledge",
      "SQL proficiency for self-serve data analysis",
      "Prior experience in a high-growth startup (Series A–C)",
      "Mobile product management experience",
    ],
  },
  {
    id: "csm",
    title: "Customer Success Manager",
    team: "customer-success",
    location: "Mumbai / Remote",
    type: "Full-time",
    experience: "3–6 years",
    overview:
      "Own the post-sale relationship for a portfolio of fleet operator accounts, driving adoption, expansion, and renewal for LAS Mobility's platform. You will be the strategic partner our customers call first — proactively identifying risk, celebrating wins, and connecting operator outcomes to platform value.",
    responsibilities: [
      "Lead structured onboarding programmes ensuring customers go live on time and at full scope",
      "Conduct regular QBRs to review health metrics, usage trends, and upcoming renewals",
      "Build and maintain customer health scores using platform usage data and sentiment signals",
      "Identify churn risk early and coordinate internal escalations to resolve issues",
      "Discover expansion opportunities and collaborate with Sales on upsell and cross-sell",
      "Deliver training sessions (live and recorded) on new platform features",
      "Escalate product bugs and feature requests with full context to the Product team",
      "Contribute to the knowledge base, onboarding playbooks, and CS team processes",
    ],
    required: [
      "3+ years as a CSM or Account Manager at a SaaS company",
      "Strong data analysis skills — able to build health dashboards and interpret usage trends",
      "Excellent written and verbal communication with enterprise stakeholders",
      "Proactive customer-facing presence — comfortable leading QBRs and executive briefings",
    ],
    preferred: [
      "Fleet, logistics, or transport domain knowledge",
      "Gainsight, ChurnZero, or Totango platform experience",
      "Experience working with distributed fleets or field operations teams",
    ],
  },
  {
    id: "hr-executive",
    title: "HR Executive",
    team: "human-resources",
    location: "Bangalore / Remote",
    type: "Full-time",
    experience: "2–4 years",
    overview:
      "Support day-to-day HR operations. You will own employee lifecycle processes, coordinate onboarding, maintain HR records, and help create a culture where every team member feels supported and informed.",
    responsibilities: [
      "Manage end-to-end employee lifecycle: onboarding, confirmation, transfers, exits",
      "Maintain accurate HRIS records and generate monthly HR analytics reports",
      "Coordinate payroll inputs and liaise with the finance team for monthly processing",
      "Administer leave, attendance, and compliance tracking",
      "Support performance management cycles — goal-setting, mid-year reviews, appraisals",
      "Organize company-wide engagement initiatives, virtual events, and recognition programmes",
      "Ensure statutory compliance — PF, ESI, gratuity, and labour law requirements",
      "Act as the first point of contact for employee queries and grievance escalations",
    ],
    required: [
      "2+ years of generalist HR experience in a technology company",
      "Working knowledge of Indian labour laws, PF, ESI, and payroll basics",
      "Proficiency in HRIS tools (Zoho People, Darwinbox, or equivalent)",
      "Strong interpersonal and communication skills — empathetic and professional",
      "High attention to detail in documentation and record management",
    ],
    preferred: [
      "Experience supporting distributed or remote-first teams",
      "Familiarity with ESOP administration",
      "MBA in Human Resources or equivalent postgraduate qualification",
      "Experience in a Series A–C stage startup environment",
    ],
  },
  {
    id: "talent-acquisition",
    title: "Talent Acquisition Specialist",
    team: "human-resources",
    location: "Bangalore / Remote",
    type: "Full-time",
    experience: "3–5 years",
    overview:
      "Own the full-cycle recruiting function. You will build talent pipelines, craft compelling candidate experiences, and partner with hiring managers to close top talent faster than the competition.",
    responsibilities: [
      "Manage full-cycle hiring: sourcing, screening, interviewing, offer negotiation, and closure",
      "Build proactive talent pipelines for critical roles across engineering, sales, and operations",
      "Partner with hiring managers to define role requirements, interview panels, and evaluation criteria",
      "Craft compelling job descriptions and employer brand content for LinkedIn and job boards",
      "Drive structured interview processes with consistent scoring rubrics and bias-reduction practices",
      "Track and report on recruiting metrics: time-to-fill, offer acceptance rate, pipeline conversion",
      "Build relationships with hiring partners, universities, and specialist communities",
      "Coordinate candidate onboarding with the HR Executive to ensure smooth transitions",
    ],
    required: [
      "3+ years of talent acquisition experience — technology or SaaS company preferred",
      "Proven ability to source and close passive candidates via LinkedIn Recruiter and Boolean search",
      "ATS proficiency (Greenhouse, Lever, or equivalent)",
      "Strong stakeholder management — comfortable influencing hiring managers at all levels",
      "Experience hiring across multiple geographies and time zones",
    ],
    preferred: [
      "Experience recruiting engineering and technical roles at growth-stage startups",
      "Knowledge of APAC and MENA talent markets",
      "Employer branding content creation on LinkedIn and social platforms",
      "Data-driven recruiting: fluency in funnel analytics and pipeline metrics",
    ],
  },
  {
    id: "fleet-ops-manager",
    title: "Fleet Operations Manager",
    team: "operations",
    location: "Dubai / Bangalore",
    type: "Full-time",
    experience: "5–9 years",
    overview:
      "Lead the operational delivery of LAS Mobility's platform for enterprise fleet clients. You will bridge the gap between technology and field operations, ensure SLA adherence, and drive continuous process improvement that translates into measurable client outcomes.",
    responsibilities: [
      "Own operational delivery metrics: SLA adherence, uptime, response times, and resolution rates",
      "Develop and maintain Standard Operating Procedures for fleet implementation and support",
      "Coordinate cross-functional teams — engineering, CS, and field technicians — on client escalations",
      "Conduct capacity planning and resource allocation for active fleet deployments",
      "Lead regular operational reviews with enterprise clients and present performance dashboards",
      "Identify bottlenecks in implementation and support workflows and drive systematic improvements",
      "Partner with Product on operational requirements and field-reported issues",
      "Manage third-party vendor relationships: hardware suppliers, telematics integrators, and logistics partners",
    ],
    required: [
      "5+ years in fleet management, telematics operations, or SaaS delivery management",
      "Strong analytical skills — comfortable building and interpreting operational dashboards",
      "Experience managing cross-functional teams across multiple time zones",
      "Proven track record of driving process improvements in a client-facing operations role",
      "Excellent stakeholder communication — executive reporting and field coordination",
    ],
    preferred: [
      "Deep knowledge of fleet telematics hardware and GPS tracking systems",
      "Experience with MENA logistics or government fleet operations",
      "PMP or PRINCE2 project management certification",
      "Familiarity with IoT protocols and device management platforms",
    ],
  },
  {
    id: "operations-executive",
    title: "Operations Executive",
    team: "operations",
    location: "Bangalore / Remote",
    type: "Full-time",
    experience: "1–3 years",
    overview:
      "Support the smooth execution of platform deployments, client onboarding, and internal operations. You will coordinate between teams, track delivery milestones, and ensure that every client goes live on time and at full scope.",
    responsibilities: [
      "Coordinate client onboarding schedules, device installation timelines, and go-live milestones",
      "Maintain operational trackers and provide daily status updates to the Fleet Operations Manager",
      "Liaise with customer success, engineering, and field teams to resolve deployment blockers",
      "Process vendor invoices, purchase orders, and hardware dispatches accurately and on time",
      "Manage internal tooling: helpdesk tickets, CRM updates, and operations dashboards",
      "Prepare reports on operational KPIs, client status, and issue resolution progress",
      "Support RFP responses with operational data, case studies, and process documentation",
      "Assist with vendor management, contract coordination, and logistics planning",
    ],
    required: [
      "1–3 years of experience in operations, project coordination, or customer delivery",
      "High proficiency in productivity tools: Google Workspace, Notion, Jira, or Asana",
      "Strong organisational skills — ability to manage multiple tasks and deadlines simultaneously",
      "Excellent written and verbal communication skills",
      "Analytical mindset — comfortable working with spreadsheets and operational data",
    ],
    preferred: [
      "Exposure to fleet management, telematics, or logistics technology",
      "Experience with CRM tools (HubSpot or Salesforce)",
      "Prior experience in a fast-paced startup or scale-up environment",
    ],
  },
  {
    id: "key-account-manager",
    title: "Key Account Manager",
    team: "key-accounts",
    location: "Dubai / Singapore / Remote",
    type: "Full-time",
    experience: "4–7 years",
    overview:
      "Own strategic enterprise accounts for LAS Mobility's fleet intelligence platform, driving retention, adoption, and revenue expansion across your portfolio. You will serve as the primary executive relationship holder for named accounts and translate client outcomes into growth opportunities.",
    responsibilities: [
      "Manage a portfolio of strategic enterprise accounts",
      "Develop and execute joint success plans tied to measurable fleet KPIs for each account",
      "Lead quarterly business reviews presenting ROI metrics, platform usage, and expansion roadmaps",
      "Identify upsell and cross-sell opportunities and collaborate with Sales to close expansion revenue",
      "Negotiate contract renewals and multi-year agreements with C-suite and procurement teams",
      "Act as the escalation point for critical issues and drive resolution through internal teams",
      "Provide structured account intelligence to Product, CS, and Sales leadership",
      "Maintain accurate account health scores, risk flags, and expansion pipeline in CRM",
    ],
    required: [
      "4+ years of key account management or strategic customer success at a SaaS company",
      "Demonstrated success in driving NRR growth above 110% across an enterprise portfolio",
      "Strong executive presence — comfortable presenting ROI analysis to C-suite stakeholders",
      "CRM proficiency: Salesforce or HubSpot account and pipeline management",
      "Experience managing complex, multi-stakeholder relationships in enterprise accounts",
    ],
    preferred: [
      "Fleet, logistics, telematics, or supply chain SaaS domain experience",
      "MENA or APAC enterprise account management background",
      "Multilingual: Arabic, Mandarin, or Bahasa as additional languages",
      "Experience with account-based marketing collaboration",
    ],
  },
  {
    id: "enterprise-account-manager",
    title: "Enterprise Account Manager",
    team: "key-accounts",
    location: "Riyadh / Dubai / Remote",
    type: "Full-time",
    experience: "5–9 years",
    overview:
      "Lead the commercial and relationship strategy for LAS Mobility's largest enterprise accounts. You will own revenue outcomes, manage executive relationships, and position LAS Mobility as a long-term strategic partner.",
    responsibilities: [
      "Own commercial accountability for a defined portfolio of enterprise and government accounts",
      "Develop multi-year account strategies aligned to each client's own plans",
      "Lead executive relationship mapping and engagement at Minister, CxO, and VP levels",
      "Structure and negotiate large-scale contracts, MSAs, and public sector framework agreements",
      "Collaborate with pre-sales, implementation, and product teams to deliver integrated client solutions",
      "Run executive business reviews with full P&L visibility and forward-looking expansion proposals",
      "Identify white-space expansion opportunities across subsidiaries, regions, and use cases",
      "Represent LAS Mobility at industry councils, fleet associations, and government advisory forums",
    ],
    required: [
      "5+ years of enterprise or strategic account management in technology or SaaS",
      "Proven track record managing accounts with ACV >$500K and multi-year contract cycles",
      "Deep understanding of enterprise procurement, RFP, and government tendering processes",
      "Executive stakeholder management experience — board and C-suite engagement",
      "Strong commercial acumen: contract structuring, margin analysis, and commercial negotiation",
    ],
    preferred: [
      "Experience with GCC government or public sector technology accounts",
      "Fleet, transport, or smart city technology background",
      "Arabic language proficiency for MENA-based accounts",
      "MBA or equivalent advanced business qualification",
    ],
  },
  {
    id: "accounts-executive",
    title: "Accounts Executive",
    team: "finance",
    location: "Bangalore",
    type: "Full-time",
    experience: "2–4 years",
    overview:
      "Handle day-to-day accounting operations, ensure compliance with statutory requirements, and maintain accurate financial records for LAS Mobility. You will work closely with the Finance Manager to deliver timely monthly closes and audit-ready books.",
    responsibilities: [
      "Process accounts payable and receivable, including vendor invoices, client billing, and collections",
      "Prepare and post journal entries, bank reconciliations, and intercompany transactions",
      "Manage GST, TDS, PF, and other statutory filings on schedule",
      "Assist with monthly, quarterly, and annual financial close processes",
      "Maintain fixed asset register and manage depreciation schedules",
      "Liaise with external auditors, tax advisors, and statutory authorities",
      "Support preparation of MIS reports and financial dashboards for leadership",
      "Maintain accurate records in accounting software (Zoho Books, Tally, or equivalent)",
    ],
    required: [
      "2–4 years of accounting experience — technology or startup company preferred",
      "Strong working knowledge of Indian accounting standards (Ind AS) and GST",
      "Proficiency in Tally ERP, Zoho Books, or equivalent accounting software",
      "Accurate and detail-oriented — zero tolerance for reconciliation errors",
      "B.Com or M.Com; CA Inter or CMA Inter preferred",
    ],
    preferred: [
      "Experience with multi-currency accounting and cross-border transactions",
      "Familiarity with SaaS revenue recognition principles (Ind AS 115)",
      "Exposure to ERP systems: SAP, Oracle NetSuite, or QuickBooks",
      "Experience in a Series A–C stage startup with rapid growth",
    ],
  },
  {
    id: "finance-manager",
    title: "Finance Manager",
    team: "finance",
    location: "Bangalore / Remote",
    type: "Full-time",
    experience: "6–10 years",
    overview:
      "Lead the finance function for LAS Mobility, owning financial planning, reporting, controls, and fundraising support. You will be a strategic partner to the CEO and leadership team, providing financial insight that drives business decisions and supports the company's growth trajectory.",
    responsibilities: [
      "Lead monthly, quarterly, and annual financial close and external audit processes",
      "Own the annual budgeting process, quarterly reforecast, and board-level financial reporting",
      "Build and maintain financial models for scenario planning, fundraising, and M&A diligence",
      "Manage statutory compliance",
      "Establish and maintain financial controls, approval workflows, and audit trails",
      "Partner with Revenue and Sales Operations on ARR tracking, billings, and collections",
      "Lead investor relations support — data room management, due diligence, cap table maintenance",
      "Build and develop the accounting and finance team as the company scales",
    ],
    required: [
      "CA (Chartered Accountant) qualification — mandatory",
      "6+ years of post-qualification experience, including 2+ years in a managerial role",
      "Deep expertise in Ind AS, GST, direct tax, and transfer pricing",
      "Experience managing multi-entity group accounting and consolidation",
      "Strong financial modelling skills — advanced Excel and/or Google Sheets",
    ],
    preferred: [
      "Prior experience at a SaaS company or high-growth technology startup",
      "Exposure to Series A–C fundraising processes and investor data rooms",
      "NetSuite, Xero, or SAP implementation or migration experience",
      "Working knowledge of UAE VAT, Singapore GST, and UK corporation tax",
    ],
  },
  {
    id: "financial-analyst",
    title: "Financial Analyst",
    team: "finance",
    location: "Bangalore / Remote",
    type: "Full-time",
    experience: "2–5 years",
    overview:
      "Build the financial intelligence layer for LAS Mobility's leadership team — delivering actionable analysis on revenue, costs, unit economics, and market opportunity. You will own the FP&A function, maintain financial models, and translate data into strategic recommendations.",
    responsibilities: [
      "Build and maintain detailed financial models: P&L, balance sheet, cash flow, and DCF",
      "Own SaaS metrics reporting: ARR, MRR, churn, LTV, CAC, payback period, and NRR",
      "Prepare monthly management accounts and variance analysis against budget and forecast",
      "Conduct market sizing, competitive benchmarking, and commercial opportunity analysis",
      "Support fundraising and board reporting with investor-grade financial decks",
      "Partner with Sales and CS teams on deal economics, pricing analysis, and quota modelling",
      "Automate financial reporting workflows using Python, SQL, or BI tools",
      "Maintain the company's data warehouse and financial dashboards (Metabase, Looker, or Tableau)",
    ],
    required: [
      "2–5 years of FP&A or financial analysis experience — technology company preferred",
      "Advanced Excel / Google Sheets financial modelling (three-statement, DCF, scenario analysis)",
      "Strong understanding of SaaS business model and subscription unit economics",
      "SQL proficiency — comfortable writing queries against business databases",
      "Bachelor's in Finance, Economics, or Engineering; MBA/CFA a strong plus",
    ],
    preferred: [
      "Experience with BI tools: Looker, Metabase, Power BI, or Tableau",
      "Python for financial data analysis and automation",
      "Prior experience at a SaaS company, investment bank, or venture-backed startup",
      "Exposure to Series A–C fundraising and investor relations processes",
    ],
  },
];

export const teamName = (id: TeamId) => TEAMS.find((t) => t.id === id)?.name ?? id;

export const roleById = (id: string) => ROLES.find((r) => r.id === id);
export const roleByTitle = (title: string) => ROLES.find((r) => r.title === title);

/** What the application form may send, and what /api/apply accepts. */
export const RESUME = {
  /** 5 MiB, the API's own limit. */
  maxBytes: 5 * 1024 * 1024,
  /** The three types the API accepts, by file ending. */
  types: {
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  } as Record<string, string>,
  accept:
    ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
} as const;

export const COVER_LETTER_MAX = 500;

/** The id of the sheet that holds the application form: "Apply for this role" brings it into view. */
export const APPLY_SHEET_ID = "application";
