import type {
  DivisionCode,
  DivisionInfo,
  PillarData,
  PillarId,
  PortfolioProduct,
  SolutionLens,
} from '../types/isg';

export const PILLAR_ORDER: PillarId[] = [
  'infrastructure',
  'networking',
  'platform',
  'data-layer',
  'security',
];

// Slide order from top to bottom on the Portfolio Architecture Map
export const SLIDE_PILLAR_ORDER: PillarId[] = [
  'security',
  'data-layer',
  'platform',
  'networking',
  'infrastructure',
];

export const DIVISIONS: DivisionInfo[] = [
  {
    code: 'VCF',
    name: 'VMware Cloud Foundation',
    description: 'Private cloud stack, hybrid AWS cloud, telco cloud, VMware Salt, HyperArmor ESX protection & cyber recovery',
    bgHex: '#dbeafe',
    borderHex: '#2563eb',
    textHex: '#1e3a8a',
  },
  {
    code: 'AOD',
    name: 'Agile Operations Division',
    description: 'Cross-domain network observability, synthetic DEM, enterprise automation & portfolio governance',
    bgHex: '#d3f9d8',
    borderHex: '#2b8a3e',
    textHex: '#14532d',
  },
  {
    code: 'ANS',
    name: 'Application Networking & Security',
    description: 'Software-defined lateral security, advanced threat prevention & elastic application delivery',
    bgHex: '#e5dbff',
    borderHex: '#5f3dc4',
    textHex: '#3b0764',
  },
  {
    code: 'TNZ',
    name: 'Tanzu & TrueSource OSS',
    description: 'Cloud-native Kubernetes app platform plus SLSA-3 trusted Spring, OSS, Data & Messaging services',
    bgHex: '#ffe8cc',
    borderHex: '#d9480f',
    textHex: '#7c2d12',
  },
  {
    code: 'IMS',
    name: 'Identity Management Security',
    description: 'Agentic AI runtime control (AgentMinder), Privileged Access Management & Layer7 API security',
    bgHex: '#f1f5f9',
    borderHex: '#475569',
    textHex: '#0f172a',
  },
  {
    code: 'MSD',
    name: 'Mainframe Software Division',
    description: 'Mission-critical z/OS Db2 management, SYSVIEW observability, batch, Endevor SCM & Top Secret',
    bgHex: '#c92a2a',
    borderHex: '#991b1b',
    textHex: '#ffffff',
  },
  {
    code: 'ESG',
    name: 'Enterprise Security Group',
    description: 'Symantec ZTNA, DLP, Edge SWG & CBX (Carbon Black XDR)',
    bgHex: '#f8d7e8',
    borderHex: '#a61e4d',
    textHex: '#500724',
  },
];

export const SILICON_FOUNDATION = {
  title: 'SILICON',
  subtitle: 'Broadcom Custom AI XPUs · Tomahawk & Jericho Ethernet Switches · Brocade FC & PCIe/Storage Silicon',
  summary:
    'Broadcom’s Infrastructure Software Group runs atop industry-leading custom AI accelerators, high-radix Ethernet switching silicon, and high-speed storage/PCIe connectivity — giving enterprise private clouds hardware-to-software performance and resilience.',
};

export const PAIS_EEA_FOOTNOTE =
  '*EEA Commercial Note: In EEA countries, Private AI Services (PAIS) is not part of the standard VCF subscription — it is licensed as a separate add-on.';

export const PILLARS: PillarData[] = [
  {
    id: 'infrastructure',
    number: 1,
    name: 'Infrastructure (Open & Mainframe)',
    shortName: 'Infrastructure',
    accentColor: '#2563eb',
    heroGradient: 'linear-gradient(125deg, #101826 5%, #1d4ed8 115%)',
    eyebrow: 'Pillar 01 · Private Cloud & Mainframe Software',
    subtitle:
      'Sovereign private cloud & Private AI (VCF w/PAIS* — EEA countries add-on), carrier Telco cloud, VMware Salt, HyperArmor ESX protection & Live Recovery — united with 5 core z/OS Mainframe solutions.',
    tags: ['VCF (w/PAIS*)', 'HyperArmor', 'VLR', 'VMware Salt', 'z/OS Mainframe (MSD)'],
    overviewIntro:
      'Broadcom’s Infrastructure pillar spans both Private Cloud (VMware Cloud Foundation, VMware Salt, HyperArmor, and Live Recovery) and the Mainframe Software Division (Db2, SYSVIEW, Workload Automation, CA Endevor, and Top Secret) so enterprises modernize private clouds without abandoning z/OS resilience.',
    products: [
      {
        id: 'vcf-pais',
        pillarId: 'infrastructure',
        division: 'VCF',
        subGroup: 'open',
        slideLabel: 'VCF (w/PAIS*)',
        name: 'VMware Cloud Foundation (w/ Private AI Services*)',
        shortName: 'VCF (w/PAIS*)',
        category: 'Private Cloud · Private Cloud & Private AI',
        tagline: 'Full-stack private cloud with Private AI Services (PAIS* — separate add-on in EEA countries) for on-prem LLMs & GPUs',
        summary:
          'Broadcom’s flagship integrated private cloud stack combining compute (vSphere), storage (vSAN), networking (NSX), and Cloud Operations/Automation — expandable with Private AI Services (PAIS*) for GPU pooling, multi-tenant LLM serving, and confidential AI. In EEA countries, PAIS is not part of the regular VCF subscription and is licensed as a separate add-on.',
        highlights: [
          'Unifies compute, storage, network, and lifecycle management under one predictable TCO model',
          'PAIS* runs LLMs and agentic AI locally with GPU pooling and Artifact Mirroring (`vcf pais amt`)',
          'Supports confidential computing so sensitive corporate IP never leaves the customer data center',
          'EEA Licensing: In EEA countries, Private AI Services (PAIS) is not included in the standard VCF subscription and must be quoted as an add-on',
        ],
        businessImpact:
          'Curbs spiraling public cloud bills while giving teams a sovereign, turn-key Private AI cloud.',
        whenToPitch:
          'Pitch when CIOs complain about runaway public cloud costs or want on-prem GenAI/GPU pooling — in EEA countries, always quote PAIS as a separate VCF add-on.',
        licensingNote: PAIS_EEA_FOOTNOTE,
      },
      {
        id: 'vcf-telco',
        pillarId: 'infrastructure',
        division: 'VCF',
        subGroup: 'open',
        slideLabel: 'VCF TELCO',
        name: 'VMware Cloud Foundation for Telco',
        shortName: 'VCF Telco',
        category: 'Open · Carrier-Grade 5G & Edge Cloud',
        tagline: 'Telco-hardened VCF blueprints for 5G Core (AMF, SMF, UPF), RAN & Edge network functions',
        summary:
          'Specialized carrier-grade architecture of VMware Cloud Foundation tailored for Communications Service Providers (CSPs). Underpins high-throughput 5G control and user planes across core data centers and distributed cell-site edge locations.',
        highlights: [
          'Deterministic carrier performance for 5G Core CNFs/VNFs (AMF, SMF, UPF) and Open RAN',
          'Multi-site lifecycle automation spanning core and thousands of edge PoPs',
          'Integrates seamlessly with HyperArmor and vDefend to protect critical national telecom infrastructure',
        ],
        businessImpact:
          'Accelerates 5G monetization and slashes telco operational complexity across core and edge.',
        whenToPitch:
          'Pitch to telecom operators and service providers rolling out 5G Core, MEC, or edge clouds.',
      },
      {
        id: 'salt-security-automation',
        pillarId: 'infrastructure',
        division: 'VCF',
        subGroup: 'open',
        slideLabel: 'SALT SECURITY AUTOMATION',
        name: 'VMware Salt (VCF Operations & ACC)',
        shortName: 'VMware Salt',
        category: 'Private Cloud · Continuous Compliance & Drift Remediation',
        tagline: 'Embedded Salt RaaS & minions enforcing CIS hardening, CVE scans & programmatic auto-remediation',
        summary:
          'Official Broadcom engine VMware Salt (not to be confused with third-party Salt Security): built directly into VCF Operations (`salt-raas`) and powering the VMware Advanced Cyber Compliance (ACC) add-on to enforce continuous, event-driven security posture across vCenter, NSX, SDDC Manager, and guest OS fleets.',
        highlights: [
          'Evaluates infrastructure continuously against CIS benchmarks, DISA STIGs & CVE advisories',
          'Programmatic `/raas/rpc` API lets SecOps push custom hardening states and auto-remediate drift',
          'Powers the VMware Advanced Cyber Compliance (ACC) add-on to slash compliance MTTR',
        ],
        businessImpact:
          'Eliminates configuration drift and keeps private cloud estates continuously audit-ready.',
        whenToPitch:
          'Pitch when Ops/SecOps teams struggle with manual CIS hardening or compliance drift across VMs/SDDC.',
      },
      {
        id: 'hyperarmor',
        pillarId: 'infrastructure',
        division: 'VCF',
        subGroup: 'open',
        slideLabel: 'HYPERARMOR',
        name: 'VMware HyperArmor',
        shortName: 'HyperArmor',
        category: 'Private Cloud · Hypervisor Zero-Day & Credential Shield',
        tagline: 'Proactive ESX hypervisor defense with rebootless virtual patching & SSH MFA controls',
        summary:
          'Part of Broadcom’s VMware Cloud Foundation (VCF) Division, VMware HyperArmor is a purpose-built security shield for the ESX 8.x+ hypervisor layer. Mitigates AI-accelerated ransomware and hypervisor attacks targeting unpatched vulnerabilities or stolen root credentials.',
        highlights: [
          'Host-layer virtual patching neutralizes CVEs immediately without waiting for maintenance reboots',
          'Strict execution controls and mandatory MFA for SSH stop lateral root-credential abuse',
          'Hardens the core virtualization foundation beneath every business-critical VM and container',
        ],
        businessImpact:
          'Seals the #1 high-value target in enterprise data centers—the hypervisor—against ransomware.',
        whenToPitch:
          'Pitch when CISOs fear ESX ransomware, stolen root passwords, or unpatched hypervisor zero-days.',
      },
      {
        id: 'vlr',
        pillarId: 'infrastructure',
        division: 'VCF',
        subGroup: 'open',
        slideLabel: 'VLR',
        name: 'VMware Live Recovery (VLR)',
        shortName: 'VMware Live Recovery',
        category: 'Open · Cyber & Disaster Recovery',
        tagline: 'Unified DR and ransomware recovery with isolated on-prem clean rooms & automated runbooks',
        summary:
          'Integrated directly into VCF, VMware Live Recovery combines automated Disaster Recovery with guided Cyber Recovery. Isolates suspect snapshots inside a locked clean room to inspect for malware before restoring production workloads.',
        highlights: [
          'On-premises isolated Recovery Clean Room validates snapshots free of latent ransomware',
          'Automated orchestration and continuous replication deliver predictable, rapid RTO/RPO',
          'Single recovery control plane covering both classic site outages and modern cyberattacks',
        ],
        businessImpact:
          'Prevents costly re-infection after a cyber incident and satisfies strict DORA/NIS2 resilience SLAs.',
        whenToPitch:
          'Pitch when customers need guaranteed ransomware recovery or clean-room validation SLAs.',
      },
      {
        id: 'mgmt-db2',
        pillarId: 'infrastructure',
        division: 'MSD',
        subGroup: 'mainframe',
        slideLabel: 'Mgmt for DB2',
        name: 'Broadcom Mainframe Management for Db2',
        shortName: 'Mgmt for DB2',
        category: 'Mainframe · z/OS Database Operations',
        tagline: 'High-availability administration, SQL performance tuning, schema & recovery suite for z/OS Db2',
        summary:
          'Comprehensive database management suite engineered for IBM Db2 on z/OS. Automates schema changes, tunes SQL bottlenecks, minimizes CPU/MIPS consumption, and accelerates high-integrity backup and recovery of core banking and ERP records.',
        highlights: [
          'Proactive SQL and subsystem tuning cuts expensive mainframe MIPS consumption',
          'Automated schema migrations and administration utilities eliminate manual DBA errors',
          'Fast, consistent point-in-time recovery safeguards mission-critical Db2 systems of record',
        ],
        businessImpact:
          'Keeps core mainframe transactional databases fast, available, and cost-efficient.',
        whenToPitch:
          'Pitch to Mainframe DBAs and CIOs running heavy Db2 workloads needing lower MIPS & zero downtime.',
      },
      {
        id: 'sysview',
        pillarId: 'infrastructure',
        division: 'MSD',
        subGroup: 'mainframe',
        slideLabel: 'SYSVIEW',
        name: 'Broadcom SYSVIEW Performance Management',
        shortName: 'SYSVIEW',
        category: 'Mainframe · Real-Time z/OS Observability',
        tagline: 'Deep real-time z/OS monitoring across CICS, IMS, TCP/IP & Db2 with automated alerts',
        summary:
          'Industry-leading real-time performance management solution for z/OS and its subsystems (CICS, IMS, MQ, TCP/IP, Db2). Delivers unified visibility, exception tracking, historical baselines, and real-time threshold alerting (with Insight Query Language / IQL provided by SYSVIEW Performance Management Option for Db2).',
        highlights: [
          'Instant root-cause isolation across z/OS LPARs, CICS regions, and network stacks',
          'Automated threshold alerts and historical trend analysis prevent SLA breaches',
          'Unifies telemetry so mainframe and open-systems teams troubleshoot bottlenecks fast',
        ],
        businessImpact:
          'Prevents costly mainframe slowdowns and turns reactive firefighting into proactive stability.',
        whenToPitch:
          'Pitch when z/OS operations lack real-time visibility across CICS, IMS, Db2, or TCP/IP subsystems.',
      },
      {
        id: 'workload-automation',
        pillarId: 'infrastructure',
        division: 'MSD',
        subGroup: 'mainframe',
        slideLabel: 'WORKLOAD AUTOMATION',
        name: 'Broadcom Mainframe Workload Automation',
        shortName: 'MF Workload Auto',
        category: 'Mainframe · Enterprise Batch & Hybrid Scheduling',
        tagline: 'Mission-critical z/OS & hybrid batch orchestration (CA 7 / ESP) protecting SLA deadlines',
        summary:
          'Enterprise workload scheduling and automation powering the world’s largest mainframe batch estates (including CA 7 and ESP). Coordinates millions of daily jobs and cross-platform data dependencies between z/OS and distributed clouds.',
        highlights: [
          'Critical-path prediction alerts operators before nightly batch windows miss business SLAs',
          'Bridges mainframe JCL jobs cleanly with distributed and cloud workflows',
          'Full audit trails and automated restart/recovery logic for regulated financial cycles',
        ],
        businessImpact:
          'Guarantees on-time end-of-day settlements, billing runs, and core enterprise batch processing.',
        whenToPitch:
          'Pitch when batch windows overrun SLAs or mainframe jobs must synchronize with cloud pipelines.',
      },
      {
        id: 'ca-endevor',
        pillarId: 'infrastructure',
        division: 'MSD',
        subGroup: 'mainframe',
        slideLabel: 'CA ENDEVOR',
        name: 'Broadcom CA Endevor',
        shortName: 'CA Endevor',
        category: 'Mainframe · z/OS Source & Release Management',
        tagline: 'Enterprise z/OS software change & configuration management automating parallel DevOps',
        summary:
          'The de-facto standard Software Change and Configuration Management (SCM) system for IBM z/OS. Governs source code, COBOL/PL/I builds, Db2 package binds, and automated promotions across dev, QA, and production—integrating with modern Git/CI pipelines.',
        highlights: [
          'Automates build dependencies, footprint verification, and conflict-free parallel development',
          'Connects legacy z/OS repositories seamlessly with Git, VS Code, and modern CI/CD tools',
          'Enforces tamper-proof audit trails for every change promoted to mainframe production',
        ],
        businessImpact:
          'Accelerates mainframe release velocity while guaranteeing audit compliance and code integrity.',
        whenToPitch:
          'Pitch when mainframe dev teams want modern CI/CD speed without sacrificing z/OS governance.',
      },
      {
        id: 'top-secret',
        pillarId: 'infrastructure',
        division: 'MSD',
        subGroup: 'mainframe',
        slideLabel: 'TOP SECRET',
        name: 'Broadcom Top Secret for z/OS',
        shortName: 'Top Secret',
        category: 'Mainframe · z/OS Zero Trust Access Control',
        tagline: 'Enterprise External Security Manager (ESM) enforcing least privilege across z/OS, CICS & Db2',
        summary:
          'Premier mainframe External Security Manager (ESM) enforcing strict Principle of Least Privilege across z/OS, USS, zLinux, CICS, and Db2. Separates security administration from database ownership with granular, auditable access policies.',
        highlights: [
          'Granular protection for z/OS datasets, transactions, USS files, and Top Secret Option for Db2',
          'Prevents native Db2 cascading revokes and cleanly separates DBA vs. SecAdmin duties',
          'Supports compliance reporting, MFA integration, and enterprise IAM governance',
        ],
        businessImpact:
          'Protects the crown-jewel mainframe environment from unauthorized access and audit findings.',
        whenToPitch:
          'Pitch when Mainframe Security / CISO teams need strict least-privilege & Db2 separation of duties.',
      },
    ],
    videoTitle: 'SE Briefing: Private Cloud (VCF w/PAIS*, HyperArmor, VLR) & z/OS Mainframe',
    videoDurationSec: 176,
    videoChapters: [
      {
        id: 'infra-c1',
        title: '1. Private Cloud + Mainframe Together',
        startSec: 0,
        endSec: 40,
        visualType: 'intro',
        badge: 'Pillar 01 Strategy',
        visualBullets: [
          'Broadcom unifies Private Cloud Infrastructure (VCF, Telco, Salt, HyperArmor, VLR)',
          'Backed by 5 mission-critical z/OS Mainframe Software Division (MSD) solutions',
          'Built atop Broadcom Silicon for predictable private cloud & AI economics',
        ],
        diagramNodes: ['VCF Open Stack', 'Mainframe (MSD)', 'Broadcom Silicon'],
        script:
          'Welcome to Pillar 1 — Infrastructure, spanning both Private Cloud and Mainframe! On the Private Cloud side, enterprises fight spiraling public cloud bills, hypervisor threats, and ransomware. On the Mainframe side, core banking and ERP run on z/OS. Broadcom ISG covers all 10 infrastructure products under one strategic roof.',
      },
      {
        id: 'infra-c2',
        title: '2. VCF (w/PAIS*), Telco, VMware Salt, HyperArmor & VLR',
        startSec: 40,
        endSec: 90,
        visualType: 'product-a',
        badge: 'Private Cloud Infrastructure (5)',
        visualBullets: [
          'VCF (w/PAIS*) delivers full-stack Private Cloud + Private AI GPU services (EEA countries: PAIS is a separate add-on)',
          'VCF Telco powers 5G Core & Edge; VMware Salt (VCF Operations & ACC) fixes CIS/CVE drift',
          'HyperArmor (VCF Division) shields ESX hosts (virtual patching/SSH MFA) + VLR clean-room recovery',
        ],
        diagramNodes: ['VCF w/PAIS*', 'VMware Salt', 'HyperArmor & VLR'],
        script:
          'Let us walk through the 5 Private Cloud infrastructure products: VCF with PAIS gives customers a unified private cloud plus on-prem Private AI Services — important commercial note: in EEA countries, Private AI Services (PAIS) is not part of the regular VCF subscription, so always quote it as a separate add-on. VCF Telco brings carrier-grade 5G reliability. VMware Salt powers VCF Operations and Advanced Cyber Compliance via API, VMware HyperArmor protects the ESX hypervisor without reboots, and VMware Live Recovery (VLR) validates backups in an isolated clean room.',
      },
      {
        id: 'infra-c3',
        title: '3. z/OS Mainframe Suite (MSD)',
        startSec: 90,
        endSec: 136,
        visualType: 'product-b',
        badge: 'Mainframe Division (5)',
        visualBullets: [
          'Mgmt for DB2 tunes & protects core z/OS Db2 records; SYSVIEW monitors real-time health',
          'Workload Automation (CA 7/ESP) guarantees nightly batch & hybrid SLAs',
          'CA Endevor governs z/OS DevOps changes + Top Secret enforces least-privilege access',
        ],
        diagramNodes: ['Mgmt for DB2 & SYSVIEW', 'Workload Auto & Endevor', 'Top Secret'],
        script:
          'Now the 5 Mainframe Software Division (MSD) solutions: Management for DB2 optimizes and protects core z/OS databases, while SYSVIEW pinpoints performance bottlenecks across CICS, IMS, and Db2 in real time. Workload Automation orchestrates batch SLAs, CA Endevor automates z/OS code promotions, and Top Secret locks down access with least-privilege controls.',
      },
      {
        id: 'infra-c4',
        title: '4. Cross-Pillar Elevator Readiness',
        startSec: 136,
        endSec: 176,
        visualType: 'case-solution',
        badge: 'Elevator Pitch Tip',
        visualBullets: [
          'Private AI & Cloud TCO questions? Reach for VCF (w/PAIS* — add-on in EEA countries) or VCF Telco',
          'Hypervisor / Compliance / Ransomware? Pick HyperArmor, VMware Salt, or VLR',
          'Mainframe Db2, monitoring, batch, DevOps, or access? Pick the matching MSD crate!',
        ],
        diagramNodes: ['VCF / HyperArmor / VLR', 'MSD Mainframe Suite', '3D Elevator Ready'],
        script:
          'When you step into the 3D Elevator, remember how Infrastructure pairs with other pillars — and keep in mind that in EEA countries, Private AI Services (PAIS) is licensed as a separate VCF add-on: VCF w/PAIS or HyperArmor often pair with vDefend or Tanzu Platform, while SYSVIEW and Top Secret shine in compliance pitches alongside ATP, DLP, and ZTNA. Head back to the Portfolio Map or launch the Elevator!',
      },
    ],
  },
  {
    id: 'networking',
    number: 2,
    name: 'Networking',
    shortName: 'Networking',
    accentColor: '#5f3dc4',
    heroGradient: 'linear-gradient(125deg, #1b1336 5%, #5f3dc4 115%)',
    eyebrow: 'Pillar 02 · Lateral Security, App Delivery & Network Ops',
    subtitle:
      'Stop east-west attacks with VMware vDefend & ATP, scale apps with Avi Load Balancer, inspect encrypted web traffic via Edge SWG, and observe every hop with DX NetOps.',
    tags: ['vDEFEND', 'ATP', 'AVI', 'Edge SWG', 'NETOPS'],
    overviewIntro:
      'Perimeter firewalls leave east-west data center traffic wide open, while cloud and hybrid apps demand resilient delivery and end-to-end observability. Broadcom’s Networking pillar unites Application Networking & Security (ANS), Enterprise Security (ESG), and Agile Operations (AOD).',
    products: [
      {
        id: 'vdefend',
        pillarId: 'networking',
        division: 'ANS',
        slideLabel: 'vDEFEND',
        name: 'VMware vDefend',
        shortName: 'vDefend',
        category: 'ANS · Lateral Security & Micro-Segmentation',
        tagline: 'Distributed firewall & Zero Trust workload micro-segmentation built natively for VCF',
        summary:
          'Software-defined lateral security architecture embedded directly inside VCF private clouds. Enforces distributed firewalls and granular micro-segmentation policies that move dynamically with every VM and container.',
        highlights: [
          'Blocks ransomware and attacker lateral movement across east-west data center traffic',
          'Policies attach directly to workloads—no physical switch rewiring or firewall hairpinning',
          'Automated security tagging scales effortlessly across multi-zone private clouds',
        ],
        businessImpact:
          'Shrinks internal blast radius to near-zero and satisfies strict Zero Trust segmentation audits.',
        whenToPitch:
          'Pitch whenever a customer has a flat internal network or fears ransomware spreading east-west.',
      },
      {
        id: 'atp',
        pillarId: 'networking',
        division: 'ANS',
        slideLabel: 'ATP',
        name: 'VMware vDefend Advanced Threat Prevention (ATP)',
        shortName: 'ATP',
        category: 'ANS · Distributed IDS/IPS & NDR',
        tagline: 'Distributed IDS/IPS, malware prevention, Network Traffic Analysis & GenAI security assistant',
        summary:
          'Enhances vDefend with deep packet inspection and behavioral threat detection distributed across every hypervisor host. Combines IDS/IPS, sandboxing, Network Traffic Analysis (NTA), and GenAI-assisted triage.',
        highlights: [
          'Detects sophisticated command-and-control and zero-day exploits inside encrypted east-west flows',
          'Distributed architecture scales inspection capacity automatically as VCF clusters grow',
          'GenAI co-pilot streamlines threat investigation and recommends rapid containment rules',
        ],
        businessImpact:
          'Catches stealthy lateral intrusions before data exfiltration or encryption begins.',
        whenToPitch:
          'Pitch to SecOps/NetSec teams needing deep IDS/IPS and behavioral NDR inside their private cloud.',
      },
      {
        id: 'avi',
        pillarId: 'networking',
        division: 'ANS',
        slideLabel: 'AVI',
        name: 'VMware Avi Load Balancer',
        shortName: 'Avi Load Balancer',
        category: 'ANS · Multi-Cloud ADC & WAF',
        tagline: 'Software-defined load balancing, GSLB, Web Application Firewall & real-time app analytics',
        summary:
          'Elastic, software-defined Application Delivery Controller (ADC) replacing legacy hardware load balancers. Delivers centralized control, automated autoscaling, Global Server Load Balancing (GSLB), and L7 WAF across on-prem and public clouds.',
        highlights: [
          'Spins up virtual services in seconds via API/Kubernetes Ingress instead of weeks-long tickets',
          'Integrated Web Application Firewall (WAF) blocks OWASP Top-10 exploits at the app edge',
          'Deep real-time telemetry traces client-to-server latency per transaction',
        ],
        businessImpact:
          'Eliminates hardware appliance bottlenecks while keeping customer-facing apps fast and resilient.',
        whenToPitch:
          'Pitch when app teams wait on hardware F5/Citrix tickets or need elastic multi-cloud WAF & GSLB.',
      },
      {
        id: 'edge-swg',
        pillarId: 'networking',
        division: 'ESG',
        slideLabel: 'Edge SWG',
        name: 'Symantec Edge Secure Web Gateway (Edge SWG)',
        shortName: 'Edge SWG',
        category: 'ESG · Proxy Web Security & SSL Inspection',
        tagline: 'High-performance SGOS proxy inspecting encrypted web traffic, blocking malware & Shadow IT',
        summary:
          'Formerly Blue Coat ProxySG / ASG, Symantec Edge SWG uses a hardened proxy architecture on SGOS to terminate, decrypt, and deeply inspect outbound/inbound web and cloud traffic across appliances, virtual editions, and hybrid WSS.',
        highlights: [
          'High-speed SSL/TLS decryption uncovers threats hidden inside encrypted HTTPS streams',
          'Granular Content Policy Language (CPL) enforces policies by user, group, risk, and app',
          'Native DLP & CASB integration governs Shadow IT and blocks risky SaaS/AI uploads',
        ],
        businessImpact:
          'Stops web-borne malware and Shadow IT leakage without slowing down enterprise browsing.',
        whenToPitch:
          'Pitch when enterprises need deep SSL decryption, granular proxy web policies, or Shadow IT control.',
      },
      {
        id: 'netops',
        pillarId: 'networking',
        division: 'AOD',
        slideLabel: 'NETOPS',
        name: 'Broadcom DX NetOps',
        shortName: 'DX NetOps',
        category: 'AOD · Enterprise & Carrier Network Observability',
        tagline: 'Multi-vendor fault, performance & flow observability with automated root-cause analysis',
        summary:
          'Carrier- and enterprise-scale network operations platform delivering unified fault management, SNMP/streaming telemetry, flow analytics, and automated topology correlation across traditional routers, SD-WAN, and SDN fabrics.',
        highlights: [
          'Correlates millions of device metrics and traps into actionable root-cause incidents',
          'Tracks multi-vendor physical, virtual, and SDN network paths from a single pane of glass',
          'Integrates seamlessly with AppNeta to pair internal fabric health with external digital experience',
        ],
        businessImpact:
          'Cuts network MTTR dramatically and prevents brownouts across large campus, WAN, and carrier nets.',
        whenToPitch:
          'Pitch to NetOps/Telco teams drowning in multi-vendor alerts or blind to WAN/SDN bottlenecks.',
      },
    ],
    videoTitle: 'SE Briefing: vDefend, ATP, Avi, Edge SWG & DX NetOps',
    videoDurationSec: 170,
    videoChapters: [
      {
        id: 'net-c1',
        title: '1. Modern Networking Beyond Perimeter Firewalls',
        startSec: 0,
        endSec: 36,
        visualType: 'intro',
        badge: 'Pillar 02 Strategy',
        visualBullets: [
          'Internal east-west threats require workload-level security inside the cloud',
          'Applications need elastic software delivery; users need encrypted web inspection',
          'Network operations need unified fault & performance root-cause visibility',
        ],
        diagramNodes: ['Lateral Defense', 'App & Web Edge', 'Network Ops'],
        script:
          'Welcome to Pillar 2 — Networking! Today’s Networking portfolio spans 5 powerhouse products across ANS, ESG, and AOD. Let us see how vDefend, ATP, Avi, Edge SWG, and DX NetOps protect and accelerate every packet.',
      },
      {
        id: 'net-c2',
        title: '2. vDefend, ATP & Avi Load Balancer (ANS)',
        startSec: 36,
        endSec: 86,
        visualType: 'product-a',
        badge: 'ANS Stack (3)',
        visualBullets: [
          'vDefend stops lateral movement with distributed workload micro-segmentation',
          'ATP adds distributed IDS/IPS, malware sandboxing & GenAI threat triage',
          'Avi Load Balancer delivers software-defined L4-L7 balancing, GSLB & WAF',
        ],
        diagramNodes: ['vDefend Firewall', 'ATP IDS/IPS', 'Avi Load Balancer'],
        script:
          'First, our Application Networking & Security trio: VMware vDefend wraps a distributed firewall around every workload to halt east-west lateral attacks. ATP layers distributed IDS/IPS, NTA, and GenAI remediation on top. And Avi Load Balancer replaces rigid hardware ADCs with automated elastic load balancing, GSLB, and WAF.',
      },
      {
        id: 'net-c3',
        title: '3. Symantec Edge SWG & DX NetOps',
        startSec: 86,
        endSec: 132,
        visualType: 'product-b',
        badge: 'ESG & AOD (2)',
        visualBullets: [
          'Edge SWG decrypts SSL/TLS at scale and enforces granular CPL web policies',
          'DX NetOps correlates multi-vendor network faults, flows & SDN telemetry',
          'Pairs directly with AppNeta in Platform for full internal-to-SaaS visibility',
        ],
        diagramNodes: ['Edge SWG Proxy', 'SSL Inspection', 'DX NetOps'],
        script:
          'Completing Networking are Edge SWG and DX NetOps. Symantec Edge SWG terminates and decrypts HTTPS traffic through its hardened SGOS proxy to stop web threats and Shadow IT. Meanwhile, DX NetOps monitors massive multi-vendor and carrier networks to isolate root causes in seconds.',
      },
      {
        id: 'net-c4',
        title: '4. Cross-Pillar Elevator Readiness',
        startSec: 132,
        endSec: 170,
        visualType: 'case-solution',
        badge: 'Elevator Pitch Tip',
        visualBullets: [
          'Stopping east-west hypervisor attacks? Pair vDefend/ATP with HyperArmor!',
          'Scaling K8s/cloud apps? Pair Avi with VCF (w/PAIS*) and Tanzu Platform!',
          'Carrier 5G or multi-vendor WAN visibility? Pair DX NetOps with VCF Telco & AppNeta!',
        ],
        diagramNodes: ['vDefend / ATP / Avi', 'Edge SWG / NetOps', '3D Elevator Ready'],
        script:
          'Keep those pairings sharp for the 3D Elevator: vDefend and ATP pair naturally with HyperArmor and Symantec ZTNA; Avi powers Tanzu Platform apps; and DX NetOps is the go-to partner for VCF Telco and AppNeta!',
      },
    ],
  },
  {
    id: 'platform',
    number: 3,
    name: 'Platform',
    shortName: 'Platform',
    accentColor: '#0c8599',
    heroGradient: 'linear-gradient(125deg, #0b1e2d 5%, #0c8599 115%)',
    eyebrow: 'Pillar 03 · App Delivery, Hybrid AWS, DEM & Orchestration',
    subtitle:
      'Accelerate Kubernetes delivery with Tanzu Platform, burst to AWS via VMConAWS, monitor SaaS experience with AppNeta, orchestrate workflows in Automic, and align investments in Clarity.',
    tags: ['TANZU PLATFORM', 'VMConAWS', 'APPNETA', 'AUTOMIC', 'CLARITY'],
    overviewIntro:
      'Platform Engineering bridges infrastructure and business outcomes. Broadcom’s Platform pillar combines Tanzu’s modern developer velocity and AWS hybrid reach with AppNeta digital experience monitoring, Automic enterprise automation, and Clarity portfolio management.',
    products: [
      {
        id: 'tanzu-platform',
        pillarId: 'platform',
        division: 'TNZ',
        slideLabel: 'TANZU PLATFORM',
        name: 'VMware Tanzu Platform',
        shortName: 'Tanzu Platform',
        category: 'TNZ · Cloud-Native & Private AI App Platform',
        tagline: 'Curated Application Spaces & golden paths accelerating Kubernetes & agentic app delivery',
        summary:
          'Broadcom’s unified application delivery platform for Kubernetes, Spring, and private AI workloads. Abstracts DIY Kubernetes complexity behind self-service Application Spaces with automated policy, buildpacks, and fleet governance.',
        highlights: [
          'Shrinks developer wait times from weeks of YAML/cluster tickets to instant golden paths',
          'Centralized multi-cluster policy, security, and lifecycle controls for platform teams',
          'Built-in binding for TrueSource Spring, Data Services, and private GenAI inference',
        ],
        businessImpact:
          'Doubles developer release velocity while keeping multi-cluster Kubernetes compliant.',
        whenToPitch:
          'Pitch when engineering teams are slowed down by DIY Kubernetes sprawl or slow app delivery.',
      },
      {
        id: 'vmconaws',
        pillarId: 'platform',
        division: 'VCF',
        slideLabel: 'VMConAWS',
        name: 'VMware Cloud on AWS (VMConAWS)',
        shortName: 'VMConAWS',
        category: 'VCF · Dedicated Hybrid Cloud on AWS',
        tagline: 'Run vSphere/vSAN/NSX workloads on dedicated bare-metal AWS with native AWS service access',
        summary:
          'Jointly engineered Broadcom and AWS hybrid cloud platform enabling organizations to run standard VMware vSphere environments on dedicated, elastic bare-metal AWS infrastructure without refactoring applications.',
        highlights: [
          'Zero-refactor migration and seamless vMotion portability between on-prem VCF and AWS',
          'Low-latency private access to native AWS services (S3, RDS, SageMaker, Bedrock)',
          'Consistent VMware operational tooling across data center and AWS regions',
        ],
        businessImpact:
          'Delivers rapid cloud capacity bursting, data-center exit agility, and seamless AWS adjacency.',
        whenToPitch:
          'Pitch when customers want AWS scalability and native AWS services without rewriting VMware apps.',
      },
      {
        id: 'appneta',
        pillarId: 'platform',
        division: 'AOD',
        slideLabel: 'APPNETA',
        name: 'AppNeta by Broadcom',
        shortName: 'AppNeta',
        category: 'AOD · Digital Experience & Synthetic Monitoring',
        tagline: 'Active synthetic monitoring tracing SaaS, cloud & remote user experience over any ISP',
        summary:
          'Full-stack Digital Experience Monitoring (DEM) and active synthetic network path analysis integrated with DX NetOps. Extends observability outside corporate firewalls across home networks, ISPs, and third-party SaaS apps.',
        highlights: [
          '4-dimensional visibility (network path, web transaction, packet flow, Wi-Fi/ISP) from user edge',
          'Pinpoints whether slow SaaS performance is local Wi-Fi, ISP transit, or the cloud vendor',
          'Proactively catches degradations in Microsoft 365, Salesforce, or internal portals before tickets hit',
        ],
        businessImpact:
          'Eliminates finger-pointing across App, NetOps, and Cloud teams during remote-work slowdowns.',
        whenToPitch:
          'Pitch when hybrid workers complain of slow SaaS/cloud apps and IT cannot prove where latency sits.',
      },
      {
        id: 'automic',
        pillarId: 'platform',
        division: 'AOD',
        slideLabel: 'AUTOMIC',
        name: 'Automic Automation',
        shortName: 'Automic',
        category: 'AOD · Enterprise Workload & Process Orchestration',
        tagline: 'Event-driven workflow automation spanning cloud, Kubernetes, ERP & legacy systems',
        summary:
          'Enterprise-grade automation platform orchestrating complex business and IT workflows end-to-end across cloud-native microservices, SAP/ERP, data pipelines, and hybrid estates without brittle point scripts.',
        highlights: [
          'Unifies event-driven triggers, CI/CD handoffs, and enterprise ERP/data workflows',
          'Scales reliably to millions of concurrent automated processes with full audit trails',
          'Eliminates manual operational handoffs between infrastructure, data, and app teams',
        ],
        businessImpact:
          'Boosts operational reliability and frees engineering teams from repetitive manual orchestration.',
        whenToPitch:
          'Pitch when teams rely on fragile custom scripts or struggle to automate across cloud, ERP & K8s.',
      },
      {
        id: 'clarity',
        pillarId: 'platform',
        division: 'AOD',
        slideLabel: 'CLARITY',
        name: 'Broadcom Clarity',
        shortName: 'Clarity',
        category: 'AOD · Strategic Portfolio Management (SPM)',
        tagline: 'Align IT budgets, Agile squads & product roadmaps directly to strategic business outcomes',
        summary:
          'Broadcom’s Strategic Portfolio Management (SPM) platform connecting executive strategy, capital budgets, ValueOps, and Agile delivery teams so every engineering dollar tracks measurable business value.',
        highlights: [
          'Real-time visibility into budgets, team capacity, dependencies, and product roadmaps',
          'Connects executive OKRs directly to Jira/Rally Agile execution without spreadsheet chaos',
          'Empowers CIOs and PMOs to reallocate funding dynamically toward high-ROI initiatives',
        ],
        businessImpact:
          'Prevents wasted R&D spend and ensures engineering velocity translates into business impact.',
        whenToPitch:
          'Pitch to CIOs, PMOs, and Platform VPs needing roadmap transparency, capacity & budget alignment.',
      },
    ],
    videoTitle: 'SE Briefing: Tanzu Platform, VMConAWS, AppNeta, Automic & Clarity',
    videoDurationSec: 170,
    videoChapters: [
      {
        id: 'plat-c1',
        title: '1. Turning Infrastructure Into Business Velocity',
        startSec: 0,
        endSec: 36,
        visualType: 'intro',
        badge: 'Pillar 03 Strategy',
        visualBullets: [
          'Developers need instant Kubernetes golden paths & hybrid AWS reach',
          'Operations need end-to-end digital experience monitoring & workflow automation',
          'Leadership needs strategic portfolio & budget clarity across squads',
        ],
        diagramNodes: ['App Delivery', 'Hybrid & Ops', 'Portfolio Value'],
        script:
          'Welcome to Pillar 3 — Platform! Here Broadcom brings together 5 distinct tools that turn raw cloud infrastructure into software velocity: Tanzu Platform, VMware Cloud on AWS, AppNeta, Automic, and Clarity.',
      },
      {
        id: 'plat-c2',
        title: '2. Tanzu Platform & VMConAWS',
        startSec: 36,
        endSec: 84,
        visualType: 'product-a',
        badge: 'Apps & Hybrid AWS (2)',
        visualBullets: [
          'Tanzu Platform gives dev teams self-service Application Spaces & golden paths',
          'Multi-cluster Kubernetes governance & Private AI readiness out of the box',
          'VMConAWS runs vSphere workloads on bare-metal AWS with zero refactoring',
        ],
        diagramNodes: ['Tanzu Platform', 'Golden Paths', 'VMConAWS Hybrid'],
        script:
          'First, Tanzu Platform eliminates Kubernetes DIY bottlenecks by giving developers ready-to-code Application Spaces while platform engineers enforce global policies. Right beside it, VMConAWS lets customers burst VMware workloads onto dedicated AWS bare-metal hosts with zero refactoring and fast access to native AWS services.',
      },
      {
        id: 'plat-c3',
        title: '3. AppNeta, Automic & Clarity (AOD)',
        startSec: 84,
        endSec: 132,
        visualType: 'product-b',
        badge: 'AOD Operations Trio (3)',
        visualBullets: [
          'AppNeta traces user-to-SaaS digital experience across unmanaged ISP paths',
          'Automic orchestrates cross-team batch, cloud, ERP & data workflows',
          'Clarity connects IT budgets, Agile squads & roadmaps to executive OKRs',
        ],
        diagramNodes: ['AppNeta DEM', 'Automic Workflows', 'Clarity SPM'],
        script:
          'Rounding out Platform is our Agile Operations trio: AppNeta proves whether slow SaaS performance is the network, ISP, or cloud provider. Automic orchestrates end-to-end workflows across cloud and ERP without brittle scripts. And Clarity aligns budgets, Agile teams, and roadmaps to measurable business goals.',
      },
      {
        id: 'plat-c4',
        title: '4. Cross-Pillar Elevator Readiness',
        startSec: 132,
        endSec: 170,
        visualType: 'case-solution',
        badge: 'Elevator Pitch Tip',
        visualBullets: [
          'K8s + Private AI apps? Pair Tanzu Platform with VCF (w/PAIS*) & Avi!',
          'SaaS latency mystery? Pair AppNeta with DX NetOps!',
          'Enterprise orchestration & roadmap governance? Use Automic & Clarity!',
        ],
        diagramNodes: ['Tanzu / VMConAWS', 'AppNeta / Automic / Clarity', '3D Elevator Ready'],
        script:
          'In the 3D Elevator, Tanzu Platform pairs with TrueSource Spring/Data Services and AgentMinder for AI apps, while AppNeta pairs with DX NetOps and Automic pairs with TrueSource OSS & Layer7. Jump into the Elevator when ready!',
      },
    ],
  },
  {
    id: 'data-layer',
    number: 4,
    name: 'Data Layer',
    shortName: 'Data Layer',
    accentColor: '#d9480f',
    heroGradient: 'linear-gradient(125deg, #2b1408 5%, #d9480f 115%)',
    eyebrow: 'Pillar 04 · TrueSource Open Source, Data Services & DLP',
    subtitle:
      'Secure the entire software & data supply chain with TrueSource Spring, TrueSource OSS, TrueSource Data Services & TrueSource Messaging Services — protected inline by Symantec DLP.',
    tags: ['TRUESOURCE SPRING', 'TRUESOURCE OSS', 'DATA SERVICES', 'MSG SERVICES', 'DLP'],
    overviewIntro:
      'In 2025/2026 Broadcom unified enterprise Java, open-source supply chain security, and data/messaging engines under TrueSource (TNZ) — paired natively with Symantec Data Loss Prevention (DLP) so application data and intellectual property stay hardened and leak-proof.',
    products: [
      {
        id: 'truesource-spring',
        pillarId: 'data-layer',
        division: 'TNZ',
        slideLabel: 'TRUESOURCE SPRING',
        name: 'Broadcom TrueSource Spring Enterprise',
        shortName: 'TrueSource Spring',
        category: 'TNZ · Enterprise Java & Spring Governance',
        tagline: 'Commercial LTS, early-access CVEs for 50+ Spring projects & Application Advisor auto-PRs',
        summary:
          'Formerly VMware Tanzu Spring, TrueSource Spring Enterprise is Broadcom’s commercial standard backed by the official Spring creators. Covers 50+ Spring projects, OpenJDK, and Tomcat with extended support and automated vulnerability upgrades.',
        highlights: [
          'Early-access, security-only patches and extended LTS past community end-of-life',
          'TrueSource Application Advisor scans Maven/Gradle repos and opens automated upgrade PRs',
          'Covers Spring Boot, Spring Cloud, Spring Security, Tanzu OpenJDK & tc Server',
        ],
        businessImpact:
          'Eliminates Java CVE exposure and slashes developer upgrade toil across mission-critical apps.',
        whenToPitch:
          'Pitch to Java/Spring enterprises facing Spring EOL deadlines, CVE backlogs, or audit pressure.',
      },
      {
        id: 'truesource-oss',
        pillarId: 'data-layer',
        division: 'TNZ',
        slideLabel: 'TRUESOURCE OSS',
        name: 'Broadcom TrueSource Trusted Artifacts',
        shortName: 'TrueSource Artifacts',
        category: 'TNZ · SLSA-3 Open Source Supply Chain',
        tagline: 'Clean-room SLSA Level 3 Java/Python/npm libraries & hardened Bitnami Secure containers',
        summary:
          'Officially named Broadcom TrueSource Trusted Artifacts (shown as TrueSource OSS on the portfolio slide), eliminating public-repo supply chain poisoning via a private, clean-room catalog of thousands of pre-built Java, Python, and Node.js libraries plus Bitnami Secure container images and Helm charts.',
        highlights: [
          'Built in a clean-room factory with SLSA Level 3 provenance, cryptographic signing & SBOMs',
          'Covers transitive dependencies automatically so poisoned upstream packages never enter CI/CD',
          'Absorbs and hardens the enterprise Bitnami Secure Images & Helm catalog',
        ],
        businessImpact:
          'Protects CI/CD pipelines from supply-chain attacks and delivers instant SBOM compliance.',
        whenToPitch:
          'Pitch when AppSec/DevOps teams worry about poisoned npm/PyPI/Maven packages or container CVEs.',
      },
      {
        id: 'truesource-data-services',
        pillarId: 'data-layer',
        division: 'TNZ',
        slideLabel: 'TRUESOURCE DATA SERVICES',
        name: 'Broadcom TrueSource Data Services',
        shortName: 'TrueSource Data',
        category: 'TNZ · Hardened DBaaS (Postgres, MySQL, Valkey, RabbitMQ)',
        tagline: 'SLSA-3 & FIPS 140-3 PostgreSQL, MySQL, Valkey & RabbitMQ automated via Kubernetes & VCF DSM',
        summary:
          'Commercially supported, clean-room compiled distributions of PostgreSQL, MySQL, Valkey, and RabbitMQ with 24/7 engineering support and automated Day-0 to Day-N lifecycle via Kubernetes Operators and VMware Data Services Manager (DSM).',
        highlights: [
          'Self-service DBaaS provisioning, automated backups, HA failover & patching on VCF/K8s',
          'Enforces SLSA Level 3 builds, signed SBOMs, and FIPS 140-3 cryptography out of the box',
          'Powers stateful microservices and Private AI vector/caching stores on-premises',
        ],
        businessImpact:
          'Replaces fragmented community database scripts with secure, automated enterprise DBaaS.',
        whenToPitch:
          'Pitch when teams run unpatched Postgres/MySQL/Valkey in containers or need FIPS/SLSA-3 DBaaS.',
      },
      {
        id: 'truesource-msg-services',
        pillarId: 'data-layer',
        division: 'TNZ',
        slideLabel: 'TRUESOURCE MSG SERVICES',
        name: 'Broadcom TrueSource Data Services — Messaging (RabbitMQ)',
        shortName: 'TrueSource Messaging',
        category: 'TNZ · Hardened Enterprise RabbitMQ (TrueSource Data Services)',
        tagline: 'Commercially backed, supply-chain-hardened RabbitMQ & event streaming packaged under TrueSource Data Services',
        summary:
          'Part of Broadcom’s official TrueSource Data Services family (broken out separately on the portfolio slide as TrueSource Msg Services): enterprise-hardened RabbitMQ and high-scale messaging integrated with Spring AMQP / Cloud Stream and clean-room SLSA-3 security.',
        highlights: [
          'Automated provisioning, quorum queues, and high-availability scaling on Kubernetes & VCF',
          'SLSA Level 3 clean-room artifacts with rapid CVE patching and 24/7 upstream expert support',
          'Backbone for decoupled microservices, financial event buses, and AI agent task queues',
        ],
        businessImpact:
          'Guarantees zero message loss and resilient event-driven architectures at enterprise scale.',
        whenToPitch:
          'Pitch when customers rely on RabbitMQ / event-driven microservices and need HA + commercial SLAs.',
      },
      {
        id: 'dlp',
        pillarId: 'data-layer',
        division: 'ESG',
        slideLabel: 'DLP',
        name: 'Symantec Data Loss Prevention (DLP)',
        shortName: 'Symantec DLP',
        category: 'ESG · Sensitive Data & GenAI IP Protection',
        tagline: 'Discover, monitor & block PII/IP leaks across endpoints, email, cloud & GenAI prompts',
        summary:
          'Market-leading data security platform discovering, classifying, and protecting sensitive corporate IP, PII, and regulated records everywhere—across endpoints, networks, storage, cloud SaaS, and inline AI prompt channels.',
        highlights: [
          'Inspects traffic inline alongside Symantec ZTNA & Edge SWG to stop unauthorized data uploads',
          'Blocks employees from pasting proprietary code or customer PII into external public LLMs',
          'Unified policy engine simplifies GDPR, HIPAA, PCI-DSS, and DORA compliance auditing',
        ],
        businessImpact:
          'Stops costly data breaches and makes GenAI adoption safe for Legal and Compliance.',
        whenToPitch:
          'Pitch whenever Legal blocks GenAI over IP leaks or the CISO needs unified PII/data protection.',
      },
    ],
    videoTitle: 'SE Briefing: TrueSource Spring, OSS, Data/Messaging & Symantec DLP',
    videoDurationSec: 172,
    videoChapters: [
      {
        id: 'data-c1',
        title: '1. Broadcom’s New Data & Supply-Chain Layer',
        startSec: 0,
        endSec: 36,
        visualType: 'intro',
        badge: 'Pillar 04 Strategy',
        visualBullets: [
          'TrueSource unifies Spring, OSS artifacts, databases & RabbitMQ under SLSA-3',
          'Symantec DLP protects sensitive PII & IP from leaking across cloud or AI prompts',
          'Built cleanly for VCF Private Cloud and Tanzu Kubernetes platforms',
        ],
        diagramNodes: ['TrueSource Supply Chain', 'Data & Messaging', 'Symantec DLP'],
        script:
          'Welcome to Pillar 4 — the Data Layer! Broadcom reorganized enterprise Java, open-source software, databases, and messaging under TrueSource, paired directly with Symantec DLP for inline data protection. Let us unpack all 5 products.',
      },
      {
        id: 'data-c2',
        title: '2. TrueSource Spring & TrueSource OSS',
        startSec: 36,
        endSec: 84,
        visualType: 'product-a',
        badge: 'App & Supply Chain (2)',
        visualBullets: [
          'TrueSource Spring: 50+ Spring projects, LTS patches & Application Advisor auto-PRs',
          'TrueSource OSS: Clean-room SLSA Level 3 Java/Python/npm libs & Bitnami Secure Images',
          'Cryptographic signing and full SBOM provenance out of the box',
        ],
        diagramNodes: ['TrueSource Spring', 'TrueSource OSS', 'SLSA-3 & SBOMs'],
        script:
          'First, TrueSource Spring Enterprise gives Java teams early-access patches across 50+ Spring projects plus Application Advisor to automate upgrades. Alongside it, TrueSource OSS provides a private clean-room catalog of SLSA Level 3 libraries and hardened Bitnami Secure container images — blocking poisoned open-source packages before they touch builds.',
      },
      {
        id: 'data-c3',
        title: '3. TrueSource Data & Messaging + Symantec DLP',
        startSec: 84,
        endSec: 132,
        visualType: 'product-b',
        badge: 'Data Engines & DLP (3)',
        visualBullets: [
          'TrueSource Data Services: FIPS 140-3 Postgres, MySQL & Valkey automated via DSM/K8s',
          'TrueSource Messaging Services: Enterprise-hardened RabbitMQ & event streaming',
          'Symantec DLP: Stops sensitive IP and PII from leaking to cloud apps or public LLMs',
        ],
        diagramNodes: ['Postgres / Valkey', 'RabbitMQ Messaging', 'Symantec DLP'],
        script:
          'Next, TrueSource Data Services automates hardened PostgreSQL, MySQL, and Valkey with FIPS 140-3 and VCF Data Services Manager. TrueSource Messaging Services delivers resilient, SLSA-3 RabbitMQ event buses. And Symantec DLP ensures sensitive customer records and IP never leave corporate guardrails — even via GenAI prompts.',
      },
      {
        id: 'data-c4',
        title: '4. Cross-Pillar Elevator Readiness',
        startSec: 132,
        endSec: 172,
        visualType: 'case-solution',
        badge: 'Elevator Pitch Tip',
        visualBullets: [
          'Spring/OSS supply chain? Pair TrueSource Spring or OSS with Tanzu & Layer7!',
          'Statefuls & Private AI? Pair TrueSource Data Services with VCF (w/PAIS*)!',
          'IP & compliance protection? Combine Symantec DLP with ZTNA, CBX & Top Secret!',
        ],
        diagramNodes: ['TrueSource Portfolio', 'Symantec DLP', '3D Elevator Ready'],
        script:
          'In the 3D Elevator, remember: TrueSource Data & Spring power Tanzu Platform apps on VCF w/PAIS*, while Symantec DLP pairs cleanly with Edge SWG, ZTNA, and CBX to lock down regulated data!',
      },
    ],
  },
  {
    id: 'security',
    number: 5,
    name: 'Security',
    shortName: 'Security',
    accentColor: '#a61e4d',
    heroGradient: 'linear-gradient(125deg, #2b1018 5%, #a61e4d 115%)',
    eyebrow: 'Pillar 05 · Agentic AI Governance, Identity, APIs & XDR',
    subtitle:
      'Govern autonomous AI agents with AgentMinder, lock down admin credentials with PAM, secure APIs via Layer 7, enforce Zero Trust with ZTNA, and unify detection in Symantec CBX.',
    tags: ['AgentMinder', 'PAM', 'LAYER 7', 'ZTNA', 'CBX'],
    overviewIntro:
      'Modern CISOs must govern autonomous AI agents calling MCP tools, eliminate privileged credential theft, protect API gateways, replace legacy VPNs, and consolidate bloated SOC tools. Broadcom’s Security pillar unites IMS identity/API/AI governance with Symantec ESG Zero Trust & XDR.',
    products: [
      {
        id: 'agentminder',
        pillarId: 'security',
        division: 'IMS',
        slideLabel: 'AgentMinder',
        name: 'Broadcom AgentMinder',
        shortName: 'AgentMinder',
        category: 'IMS · Autonomous AI Agent Governance',
        tagline: 'Runtime "traffic controller" verifying AI agent identity, intent & MCP tool guardrails',
        summary:
          'Unveiled by Broadcom to secure the agentic AI era. Acts as an independent runtime control plane for autonomous AI agents ("digital employees") that invoke APIs, touch sensitive data, or call Model Context Protocol (MCP) servers.',
        highlights: [
          'Independently verifies non-human agent identities and authorizes calls by semantic intent',
          'Enforces hard runtime guardrails to block destructive, off-policy, or spoofed tool calls',
          'Captures closed-loop audit trails required for CISO and compliance sign-off on AI agents',
        ],
        businessImpact:
          'Turns risky autonomous AI experiments into auditable, CISO-approved production workflows.',
        whenToPitch:
          'Pitch when customers deploy autonomous AI agents or MCP servers and need runtime guardrails.',
      },
      {
        id: 'pam',
        pillarId: 'security',
        division: 'IMS',
        slideLabel: 'PAM',
        name: 'Broadcom / Symantec Privileged Access Management (PAM)',
        shortName: 'PAM',
        category: 'IMS · Vaulting & Privileged Session Control',
        tagline: 'Encrypted credential vault, Zero Trust privilege elevation & full session recording',
        summary:
          'Enterprise Privileged Access Management securing high-risk administrative accounts across physical, virtual, cloud, and hybrid estates. Eliminates standing admin passwords with encrypted vaulting and session analytics.',
        highlights: [
          'Automated password rotation and encrypted vaulting remove hardcoded admin credentials',
          'Just-in-time least-privilege elevation with full video/keystroke session recording',
          'Threat analytics detects anomalous privileged activity before attackers escalate control',
        ],
        businessImpact:
          'Stops lateral privilege escalation and satisfies strict cyber-insurance and audit mandates.',
        whenToPitch:
          'Pitch when admins share root/service passwords or auditors require privileged session recording.',
      },
      {
        id: 'layer7',
        pillarId: 'security',
        division: 'IMS',
        slideLabel: 'LAYER 7',
        name: 'Broadcom Layer7 API Management',
        shortName: 'Layer 7',
        category: 'IMS · Enterprise API Gateway & Security',
        tagline: 'Zero Trust API gateway enforcing OAuth/OIDC, threat mediation, throttling & governance',
        summary:
          'Broadcom’s flagship enterprise API gateway and management platform protecting microservices, mobile, B2B, and AI-facing APIs across hybrid and multi-cloud environments — aligned with Broadcom’s API security & IMS identity foundation.',
        highlights: [
          'Validates OAuth/OIDC tokens, enforces fine-grained rate limiting & prevents API abuse',
          'Transforms and mediates legacy SOAP/REST payloads cleanly for modern consumers',
          'Centralized API portal & policy governance eliminates shadow APIs across teams',
        ],
        businessImpact:
          'Secures the front door to enterprise microservices and accelerates partner/mobile integrations.',
        whenToPitch:
          'Pitch when organizations struggle with shadow APIs, API security gaps, or B2B gateway scale.',
      },
      {
        id: 'ztna',
        pillarId: 'security',
        division: 'ESG',
        slideLabel: 'ZTNA',
        name: 'Symantec Zero Trust Network Access (ZTNA)',
        shortName: 'ZTNA',
        category: 'ESG · Identity-Aware Application Access',
        tagline: 'Replaces legacy VPNs with continuous identity/device posture checks & inline DLP',
        summary:
          'Symantec’s cloud-native Zero Trust Network Access replaces broad, risky VPN tunnels with granular, per-application access based on verified user identity, device posture, and continuous session context.',
        highlights: [
          'Grants least-privilege access only to authorized apps—never exposing the entire internal LAN',
          'Integrates natively with Symantec DLP to inspect internal & AI-bound app traffic inline',
          'Delivers fast, agentless or unified-agent access for hybrid employees and contractors',
        ],
        businessImpact:
          'Closes VPN attack vectors and drastically improves remote access speed and security.',
        whenToPitch:
          'Pitch when customers want to retire legacy VPNs or protect hybrid access to private apps.',
      },
      {
        id: 'cbx',
        pillarId: 'security',
        division: 'ESG',
        slideLabel: 'CBX',
        name: 'Symantec CBX (Carbon Black XDR)',
        shortName: 'Symantec CBX',
        category: 'ESG · Carbon Black EDR + Symantec Converged XDR',
        tagline: 'Converges Carbon Black EDR & Threat Tracer with Symantec Edge SWG, ZTNA, CASB & DLP under one XDR console',
        summary:
          'Broadcom’s flagship Carbon Black XDR platform (CBX) uniting Carbon Black EDR and Threat Tracer with Symantec Endpoint, Edge SWG, ZTNA, CASB, Web Isolation, and DLP telemetry under one unified management plane.',
        highlights: [
          'Combines Carbon Black EDR & Threat Tracer with Symantec network, web & data telemetry',
          'Cross-domain XDR correlation shrinks alert noise and lowers third-party SIEM ingestion costs',
          'Consolidates fragmented point tools to accelerate SOC threat hunting & automated response',
        ],
        businessImpact:
          'Ends security tool sprawl, cuts licensing/SIEM bills, and speeds up incident containment.',
        whenToPitch:
          'Pitch when CISOs want to consolidate 10+ security tools and slash bloated SIEM/SOC overhead.',
      },
    ],
    videoTitle: 'SE Briefing: AgentMinder, PAM, Layer 7, ZTNA & Symantec CBX',
    videoDurationSec: 174,
    videoChapters: [
      {
        id: 'sec-c1',
        title: '1. Securing Humans, APIs & Autonomous AI Agents',
        startSec: 0,
        endSec: 38,
        visualType: 'intro',
        badge: 'Pillar 05 Strategy',
        visualBullets: [
          'Autonomous AI agents require runtime governance outside human IAM rules',
          'Privileged credentials & API gateways remain prime attacker entry points',
          'CISOs demand Zero Trust access & converged XDR instead of tool sprawl',
        ],
        diagramNodes: ['AI & API Defense', 'PAM & ZTNA', 'CBX XDR'],
        script:
          'Welcome to Pillar 5 — Security! Broadcom combines IMS (AgentMinder, PAM, Layer 7) with Symantec Enterprise Security (ZTNA and CBX) to protect human identities, APIs, endpoints, and autonomous AI agents under one cohesive architecture.',
      },
      {
        id: 'sec-c2',
        title: '2. AgentMinder, PAM & Layer 7 (IMS)',
        startSec: 38,
        endSec: 88,
        visualType: 'product-a',
        badge: 'IMS Governance Trio (3)',
        visualBullets: [
          'AgentMinder acts as a runtime traffic controller verifying AI agent intent & MCP calls',
          'PAM vaults admin passwords, enforces JIT privilege & records every session',
          'Layer 7 secures, throttles & governs enterprise APIs with OAuth/OIDC mediation',
        ],
        diagramNodes: ['AgentMinder', 'PAM Vault', 'Layer 7 API'],
        script:
          'First, our IMS trio: AgentMinder governs autonomous AI agents at runtime—verifying agent identity, inspecting intent on MCP tool calls, and writing closed-loop audit logs. PAM vaults critical admin credentials and records privileged sessions. And Layer 7 protects every microservice and B2B API boundary.',
      },
      {
        id: 'sec-c3',
        title: '3. Symantec ZTNA & CBX (Carbon Black XDR)',
        startSec: 88,
        endSec: 134,
        visualType: 'product-b',
        badge: 'Symantec Zero Trust & Carbon Black XDR',
        visualBullets: [
          'ZTNA replaces legacy VPNs with continuous identity & device-posture app access',
          'CBX (Carbon Black XDR) unites Carbon Black EDR with Symantec web, ZTNA, CASB & DLP',
          'Reduces tool sprawl and third-party SIEM costs dramatically',
        ],
        diagramNodes: ['Symantec ZTNA', 'Inline DLP', 'CBX (Carbon Black XDR)'],
        script:
          'Completing Security are Symantec ZTNA and CBX — Carbon Black XDR. ZTNA replaces wide-open corporate VPNs with strict per-app Zero Trust access that pairs inline with DLP. And CBX converges Carbon Black EDR and Threat Tracer with Symantec endpoint, web, network, and data telemetry into one unified XDR platform — shutting down tool sprawl.',
      },
      {
        id: 'sec-c4',
        title: '4. Cross-Pillar Elevator Readiness',
        startSec: 134,
        endSec: 174,
        visualType: 'case-solution',
        badge: 'Elevator Pitch Tip',
        visualBullets: [
          'Rogue AI agents? Pair AgentMinder with Tanzu Platform & TrueSource Data!',
          'DORA/NIS2 audit? Combine PAM/ZTNA/CBX with HyperArmor, VLR & Top Secret!',
          'API + OSS Supply Chain? Pair Layer 7 with TrueSource OSS & Automic!',
        ],
        diagramNodes: ['IMS Security', 'Symantec ESG', '3D Elevator Ready'],
        script:
          'In the 3D Elevator, remember: AgentMinder is your killer answer for rogue AI agents, Layer 7 secures APIs alongside Automic and TrueSource, and CBX + ZTNA anchor every Zero Trust consolidation pitch!',
      },
    ],
  },
];

export const ALL_PRODUCTS: PortfolioProduct[] = PILLARS.flatMap((pillar) => pillar.products);

const PRODUCT_MAP = new Map(ALL_PRODUCTS.map((p) => [p.id, p]));
const DIVISION_MAP = new Map(DIVISIONS.map((d) => [d.code, d]));

export function getPillarById(pillarId: PillarId): PillarData {
  return PILLARS.find((pillar) => pillar.id === pillarId) ?? PILLARS[0];
}

export function getProductById(productId: string): PortfolioProduct | undefined {
  return PRODUCT_MAP.get(productId);
}

export function getDivisionInfo(code: DivisionCode): DivisionInfo {
  return DIVISION_MAP.get(code) ?? DIVISIONS[0];
}

export const PILLAR_LAYER_META: Record<
  PillarId,
  { layerNumber: string; verb: string; subtitle: string; accentHex: string }
> = {
  security: {
    layerNumber: 'Layer 05',
    verb: 'Protect',
    subtitle: 'Zero-Trust Identity, API & Autonomous AI Agent Crown',
    accentHex: '#be185d',
  },
  'data-layer': {
    layerNumber: 'Layer 04',
    verb: 'Trust & Feed',
    subtitle: 'SLSA-3 Software Supply Chain, Hardened Data Services & DLP',
    accentHex: '#d97706',
  },
  platform: {
    layerNumber: 'Layer 03',
    verb: 'Build & Orchestrate',
    subtitle: 'Cloud-Native Apps, Multi-Cloud, DEM, Automation & SPM Governance',
    accentHex: '#0f766e',
  },
  networking: {
    layerNumber: 'Layer 02',
    verb: 'Connect & Defend',
    subtitle: 'Lateral Micro-Segmentation, Threat Prevention, ADC & NetOps',
    accentHex: '#6d28d9',
  },
  infrastructure: {
    layerNumber: 'Layer 01',
    verb: 'Run & Recover',
    subtitle: 'Dual-Engine Core: Open Private Cloud (VCF/PAIS) + Mainframe (z/OS)',
    accentHex: '#1d4ed8',
  },
};

export const SOLUTION_LENSES: SolutionLens[] = [
  {
    id: 'private-ai',
    title: 'Sovereign Private AI',
    shortLabel: 'Sovereign Private AI',
    buyer: 'CIO / Chief AI Officer',
    accentHex: '#2563eb',
    pitchSummary:
      'Run private LLMs on-prem with GPU pooling on VCF (w/PAIS* — separate add-on in EEA countries, not part of standard VCF), deploy AI apps on Tanzu & hardened TrueSource Data, inspect lateral flows with vDefend, block IP leaks via DLP, and govern autonomous agents with AgentMinder.',
    productIds: [
      'vcf-pais',
      'vdefend',
      'tanzu-platform',
      'truesource-data-services',
      'dlp',
      'agentminder',
    ],
  },
  {
    id: 'zero-trust-ransomware',
    title: 'Zero Trust & Ransomware Resilience',
    shortLabel: 'Zero Trust & Cyber Recovery',
    buyer: 'CISO / SecOps Lead',
    accentHex: '#be185d',
    pitchSummary:
      'Protect ESX hypervisors against zero-days with HyperArmor, stop lateral spread via vDefend & ATP, enforce identity-first access with ZTNA & PAM, consolidate XDR with CBX, and recover cleanly in isolated sandboxes with VLR.',
    productIds: ['hyperarmor', 'vlr', 'vdefend', 'atp', 'ztna', 'pam', 'cbx'],
  },
  {
    id: 'hybrid-mainframe',
    title: 'Hybrid Mainframe & Enterprise Ops',
    shortLabel: 'Hybrid Mainframe Ops',
    buyer: 'VP Infrastructure & Mainframe Lead',
    accentHex: '#b91c1c',
    pitchSummary:
      'Keep mission-critical z/OS Core Systems fast, automated, and Zero-Trust compliant across Db2, SYSVIEW, Endevor & Top Secret — unified with Automic hybrid orchestration, NetOps visibility, and Clarity investment governance.',
    productIds: [
      'mgmt-db2',
      'sysview',
      'workload-automation',
      'ca-endevor',
      'top-secret',
      'netops',
      'automic',
      'clarity',
    ],
  },
  {
    id: 'trusted-supply-chain',
    title: 'Trusted Supply Chain & APIs',
    shortLabel: 'Trusted Supply Chain & APIs',
    buyer: 'VP Engineering / Platform Lead',
    accentHex: '#0f766e',
    pitchSummary:
      'Ship CVE-hardened SLSA-3 Spring, OSS & Messaging services on Tanzu Platform, automate compliance drift remediation with Salt, deliver global traffic via Avi, and protect external APIs with Layer 7.',
    productIds: [
      'salt-security-automation',
      'avi',
      'tanzu-platform',
      'truesource-spring',
      'truesource-oss',
      'truesource-msg-services',
      'layer7',
    ],
  },
];

export function getProductRole(product: PortfolioProduct): string {
  const sepIndex = product.category.indexOf('·');
  return sepIndex >= 0 ? product.category.slice(sepIndex + 1).trim() : product.category;
}
