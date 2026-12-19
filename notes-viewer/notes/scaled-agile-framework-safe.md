## Scaling Agile: why it gets hard

> **Lecture:** *Advanced Software Engineering Methodology: Methodology for Large-Scale Development: Scaled Agile Framework (SAFe)* — Dr. Abhishek Tiwari, Associate Professor, The Maersk Mc-Kinney Moller Institute (abti@mmmi.sdu.dk).

**Scrum works well for one or two teams of 7–9 developers.** But what happens when you have 200 developers working on a product across 15 teams?

### Case study: e-commerce platform

**Domains:**
- **Product Catalog** — search, categories
- **Checkout & Payments** — shopping cart, payment providers
- **Shipping & Logistics** — delivery times, order tracking
- **Customer Accounts** — profiles, authentication, loyalty
- **Marketing & Promotions** — discounts, personalized offers

**Initial setup.** The company started with one Scrum team (8 people):
- one **Product Owner (PO)**: clear backlog, direct business contact;
- one **Scrum Master (SM)**: facilitated ceremonies, removed blockers;
- one **cross-functional team**: delivered features end-to-end.

Everything worked smoothly.

**Growth.** After rapid success, the company has 12 Scrum teams (120 developers):
- still one **Product Owner** for the entire platform;
- each team has its own **Scrum Master**.

### The Product Owner's challenge

- **Backlog explosion** — the backlog is too big for one Product Owner to manage.
- **Too many people to support** — the PO spends more time answering questions than understanding customers and value.
- **Conflicting priorities** — different teams or stakeholders push their own priorities, making it difficult for one PO to maintain a coherent direction.

### The Scrum Master's challenge

- **Lack of alignment** — each team optimizes for its own team, not for all.
- **Local vs systemic impediments** — team SMs can remove small blockers within their team's scope, but inter-team blockers are not removed.
- **Overlapping coordination** — endless Scrum of Scrums meetings, with no single role to organize across teams.

### Other methodologies for large-scale development

Various methods have been proposed:

- **Waterfall-scrum** — a hybrid approach where Waterfall is the overall process and Scrum is embedded.
- **Scaled Agile Framework (SAFe)**.
- **Large Scale Scrum (LeSS)**.

## Scaled Agile Framework (SAFe)

- Introduced in **2011** by **Dean Leffingwell**.
- A framework to support large organizations in scaling agile methods.
- Suitable for large organizations working on complex projects with multiple collaborating teams.
- Based on three principles: **Agile development**, **lean development**, and **system thinking**.

### SAFe essentials: levels and roles

![SAFe Essentials diagram: Portfolio at the top, then the Value Stream, the Program Level with the Agile Release Train, and the Team Level at the bottom](notes/assets/scaled-agile-framework-safe/safe-essentials.png)

*Figure 1 — SAFe Essentials.*

From top to bottom:

| Level | Roles |
| --- | --- |
| **Portfolio** | Epic Owners; Enterprise Architect |
| **Value Stream** | Solution Management; Solution Train Engineer; Solution Architect |
| **Program Level** | Business Owner; Program Management; RTE (Release Train Engineer); System Architect |
| **Team Level** | Scrum: PO → SM → Development Teams; Kanban: flow-based |

- The diagram labels the Value Stream layer **"Manage Multiple Program Levels"** and **"Program Level When > 5 or 6 Teams"**. The **Agile Release Train (ART)** is about **50–125 people**.
- **The Portfolio is always there** — even without a Value Stream, and with just one ART. In the Portfolio, **Epic Owners** come up with big initiatives, and the **Enterprise Architect** validates the feasibility of the initiative.
- If there are even more people, we get **more Agile Release Trains**. We then introduce another layer — the **Value Stream** — which communicates with more ARTs.
- **Business Owner** — has the business responsibility, talks with the stakeholders (instead of the Product Owner), and tells the Product Owners.
- **Program Management** — manages the Product Owners.
- **RTE (Release Train Engineer)** — scales the Scrum Masters of all teams; ensures all Scrum Masters are aligned.
- **System Architect** — checks the architecture of the whole system.
- All people up to this point sit on the **ART (Agile-Release Train)**.

### Process mechanism in SAFe

![Process Mechanism in SAFe: Organization Innovation Strategy → Epics → Kanban Process → Portfolio Backlog (Epic, Enablers); Value Stream Backlog (Capabilities); Program Backlog (Features); Team level Backlogs (Stories)](notes/assets/scaled-agile-framework-safe/safe-process-mechanism.png)

*Figure 2 — Process Mechanism in SAFe.*

Work flows downward through the levels:

1. **Portfolio** — Organization Innovation Strategy → Epics → Kanban Process → **Portfolio Backlog** (Epic, Enablers).
2. **Value Stream** — **Value Stream Backlog** (Capabilities).
3. **Program Level** — **Program Backlog** (Features).
4. **Team Level** — Team Level PI Objectives → **Team level Backlogs** (Stories).

**How does it work?** Start from the top:

- **People with money** want to do something. Feasibility is evaluated, and then the item goes into the **Portfolio Backlog**.
- **Enablers** give the technical feasibility of something; they come from the Enterprise Architect.
- When there is more than one ART, the Portfolio Backlog flows into the **Value Stream Backlog** as **Capabilities**.
- These then flow into the **Program Backlog** as **Features**.
- Then planning happens — **Program Increment (PI)** — at the Team Level, where Features flow into Team Level Backlogs as **Stories** (small features).
- The diagram marks **8–12 weeks** for **Program Increment (PI) Planning**.

### Portfolio Kanban

**Purpose:**
- Manage the flow of Epics at Portfolio level.
- Align initiatives with strategy & funding.
- Ensure only valuable, validated Epics move forward.

**Key roles:**
- **Epic Owner** — champions the Epic, writes the Epic Hypothesis Statement, shepherds the Epic through Funnel → Done.
- **Enterprise Architect** — provides technical feasibility, guardrails, and ensures architecture runway alignment.
- **Other stakeholders** (part of the Lean Portfolio Management function) — Executives, Business Owners, Portfolio stakeholders — provide funding, strategic alignment, and governance decisions.

**Portfolio Kanban stages.** The lecture walks through the digital wallet idea:

| Stage | The example |
| --- | --- |
| **Funnel** | Idea — "Expand digital wallet." |
| **Review** | Portfolio stakeholders check strategic alignment (yes: supports customer engagement goals). |
| **Analysis** | Epic Owner drafts hypothesis → MVP = Launch in 1 region with P2P + transaction history. Enterprise Architect checks feasibility. |
| **Backlog** | Competes with other Epics (e.g., Fraud Detection). Prioritized with executive input. |
| **Implementing** | Features flow into PI Planning; teams deliver MVP. |
| **Done** | MVP validated → adoption strong → scale nationally. |

### Program Increment (PI) Planning

- Typically **8–12 weeks**.
- A **cadence-based, face-to-face planning event** where all teams on an **Agile Release Train (ART)** align on a common mission and objectives.
- The **heartbeat of SAFe** — ensures alignment, synchronization, and transparency.

### Day 1–2 of the PI Planning event

**Day 1**
- Leadership shares *Business Context & Vision*.
- Product Management presents *Top Features*.
- Teams hold *Breakout #1*: estimate capacity, draft plan, identify dependencies.
- *Draft Plan Review* with the ART.

**Day 2**
- *Management Review* & problem solving.
- Teams hold *Breakout #2* to refine plans.
- *Final Plan Review* — teams present commitments.
- *Confidence Vote* — all participants vote.
- *Planning Retrospective*.

**Breakout.** Teams talk and identify stories. They take those based on their capability (a Bluetooth engineer takes the Bluetooth task).

### Weeks 1–10: normal Scrum

- The ART executes in **2-week Iterations (sprints)**.
- Each Iteration includes:
  - **Iteration Planning** — select stories from backlog.
  - **Daily Stand-ups** — team sync.
  - **Iteration Review** — show working software.
  - **Iteration Retrospective** — inspect & adapt.
- Teams deliver **working, tested increments** every iteration.

### Weeks 11–12: Inspect & Adapt

- Happens at the **end of PI**.
- Includes:
  - **PI System Demo** — show solution across ART.
  - **Quantitative/Qualitative Review** — measure objectives vs. business value.
  - **Problem-Solving Workshop** — identify systemic issues, create improvement backlog.
- **Output:** Improvement backlog for next PI.

### An example

![Example PI objectives: Solution Train objectives for Baja Ride, ART objectives for Ride and Player Portal, and team objectives for Teams A–D on Agile Release Train 1 and Teams W–Z on Agile Release Train 2](notes/assets/scaled-agile-framework-safe/safe-pi-objectives-example.png)

*Figure 3 — An example of PI objectives at the Solution Train, ART, and team levels. Source: [scaledagileframework.com](https://scaledagileframework.com/#overview). © Scaled Agile, Inc.*

The example has three levels of PI objectives:

- **Solution Train PI Objectives — Baja Ride:** Publish IOS app; Radar proof of concept; Improve user experience including sound and motion.
- **ART PI Objectives**
  - **Ride:** Radar proof of concept; Improve motion controls.
  - **Player Portal:** IOS app; User profile.
- **Team PI Objectives**
  - **Agile Release Train 1:** Team A — Radar proof of concept (10); Team B — Acceleration sound effect (8); Team C — Acceleration sound effect (6), Deceleration sound effect (10); Team D — Radar proof of concept (4), Improve motion controls (6).
  - **Agile Release Train 2:** Team W — IOS app (10); Team X — User profiles (7), Score cards (3); Team Y — App menu design (6), App logo design (8); Team Z — IOS app (5), User profile database (4).

The numbers in parentheses are the values shown next to each objective in the diagram.

### Quiz 1: digital wallet

A large bank wants to create a new **digital wallet** to expand its services.

- **Portfolio level:** executives are discussing the Epic *"Launch Digital Wallet within 12 months."*
- **Program level:** Product Management is prioritizing Features such as:
  - Mobile Login
  - Payment Integration
  - Transaction History
- **Team level:** Agile teams are breaking Features into Stories such as:
  - "As a user, I can log in using biometrics"
  - "As a user, I can view past transactions."

**Questions and answers:**

1. **Which role is responsible for approving the Epic?** — Not the Enterprise Architect: it is **the people who own the money and the Epic Owners**. The Enterprise Architect checks the feasibility, but does not approve it.
2. **Who defines the Features?** — **Program Management**.
3. **Who manages the Stories?** — **Product Owner**.

### Quiz 2: food delivery app expansion

- **Epic** — "Expand customer base through group orders."
  - **Features** — Split bills, Multiple addresses, Notifications.
  - **Stories** — Invite friends to join order.

**Questions:**
- Who approves the Epic?
- Who defines the Features?
- Who manages the Stories?
- Who ensures architecture supports multiple addresses?

### Hands-on activity — Mini role-play (Launch Same-Day Delivery)

Your company is an **online retailer** that wants to **launch same-day delivery** to increase customer satisfaction and stay competitive.

**Portfolio level** — draft an **Epic Hypothesis Statement**:
- Name of Epic
- Business outcome (what value to deliver)
- Leading indicators (what metrics show success)
- MVP definition (smallest experiment to test Epic)

**Program level:**
- Break the Epic into **3–5 Features** that can fit into a PI.
- Define at least **1 enabler feature** (e.g., infrastructure, compliance).
- Prioritize your Features (rank 1–5).

**Team level:**
- Choose 1 or 2 Features from the Program backlog.
- Break them down into **3–4 User Stories**.
- Draft **PI Objectives** for the team.
- Identify at least 1 risk.

### Program-level workshop output: Launch Same-Day Delivery

- Me, Marty and Katrin are Program level.
- Warehouses, Postal Service Agreements, Drones, Maps Integration for Traffic.
- **Enabler Feature:** Postal Services Existing/Transportation Logistics.

1. Postal Service Agreements
2. Warehouses
3. Drones
4. Maps Integration for Traffic

### Hands-on activity — Mini role-play (Expand Digital Wallet)

**Roles:**
- **Portfolio:** Epic Owners, Enterprise Architect.
- **Program:** Product Management, System Architect, RTE.
- **Team:** Product Owners, Scrum Masters, Agile Teams.

**Epic to Story Breakdown (Mock PI Planning):**
- Expand the digital wallet for the bank (the bank wants to create a new digital wallet to expand its services).

**Task:**
- **Portfolio:** Approve the Epic & assign the business value.
- **Program:** Define 2–3 Features.
- **Team:** Break Features into Stories.

### Open question: enablers

> **Q:** What are the enablers in this setting and who says if the enablers are met?
>
> **A:** Enablers are any kind of technological debt that would solve the problem.

### Big Picture of SAFe

![Big Picture of SAFe diagram spanning Lean Portfolio Management, Enterprise Solution Delivery, Agile Product Delivery, Team and Technical Agility, value streams, the Agile Release Train, the Continuous Delivery Pipeline, and Lean-Agile Leadership](notes/assets/scaled-agile-framework-safe/safe-big-picture.jpg)

*Figure 4 — The Big Picture of SAFe. Source: [scaledagileframework.com](https://scaledagileframework.com/#overview). © Scaled Agile, Inc.*

## Check yourself

- [ ] Explain the PO's and SM's challenges when scaling from one team to 12 teams.
- [ ] Name the roles at each SAFe level and what the RTE and System Architect do.
- [ ] Trace an Epic from the Portfolio to a Story.
- [ ] List the stages of the Portfolio Kanban.
- [ ] Describe what happens on Day 1 and Day 2 of PI Planning.
- [ ] Describe Weeks 1–10 and Weeks 11–12 of a PI.
