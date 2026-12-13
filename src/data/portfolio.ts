export const portfolioData = {
  hero: {
    name: 'Habibur Rahaman Rana',
    title: 'Administrator, IT Operations Center | Cybersecurity & Systems Engineering',
    valueStatement: '24/7 global data center operations, Microsoft/Entra ID infrastructure, EDR/SIEM security, and automated compliance',
    cta: [
      { text: 'View Resume', link: 'https://drive.google.com/drive/folders/1B5yzng9PwpBvF2d7s9lpbXqcVRZ3gGPn?usp=sharing' },
      { text: 'Contact Me', href: '#contact' }
    ]
  },
  about: {
    description: 'IT Operations Center Administrator at Gildan and certified Systems & Cybersecurity professional specializing in 24/7 global data center operations, AS400/IBM iSeries & JD Edwards batch monitoring, Microsoft-centric environments (Windows Server, Active Directory, Entra ID, M365), Commvault & Acronis disaster recovery, EDR/AV defense (SentinelOne, Bitdefender, Datto EDR), and ServiceNow/RMM/PSA incident management. Active Microsoft Certified: Azure Administrator Associate (AZ-104), Meta Front-End Developer, and Microsoft Cybersecurity Analyst.',
    location: 'Dhaka, Bangladesh'
  },
  technicalSkills: {
    categories: [
      {
        title: 'Data Center & Enterprise Ops',
        skills: ['AS400 / IBM iSeries', 'Oracle JD Edwards (JDE E1)', 'ServiceNow', 'Commvault', 'LPAR2RRD', 'Nagios Core', 'HVR / IBM FlashCopy']
      },
      {
        title: 'Endpoint Security & EDR',
        skills: ['SentinelOne', 'Bitdefender', 'Datto AV', 'Datto EDR', 'Microsoft Defender', 'Acronis Cyber Protect']
      },
      {
        title: 'Identity & Access Management',
        skills: ['Active Directory', 'Azure AD / Entra ID', 'Group Policy (GPO)', 'Conditional Access', 'FIDO2 / MFA']
      },
      {
        title: 'Cloud & Productivity',
        skills: ['Microsoft Azure', 'Microsoft 365', 'Microsoft Endpoint Manager', 'Exchange Online', 'Snowflake / Tableau Ops']
      },
      {
        title: 'Email Security & Awareness',
        skills: ['Graphus', 'Barracuda Email Protection', 'BullPhish ID', 'SPF / DKIM / DMARC', 'Firewalls']
      },
      {
        title: 'MSP/RMM-PSA & Dev Platforms',
        skills: ['Datto RMM', 'Autotask PSA', 'Ninja RMM', 'ConnectWise Manage', 'IT Glue', 'Next.js / React.js']
      },
      {
        title: 'Infrastructure & Networking',
        skills: ['WAN/LAN', 'Routers', 'VPN', 'Terminal Services', 'Hyper-V / VMware', 'pfSense / OPNsense']
      }
    ]
  },
  experience: [
    {
      role: 'Administrator, IT Operations Center',
      company: 'Gildan',
      companyUrl: 'https://gildancorp.com',
      location: 'Dhaka, Bangladesh · On-site',
      period: 'Sep 2026 – Present',
      achievements: [
        'Maintain 24/7 continuous monitoring, operational reliability, and physical security across global data center facilities (HVAC, backup generators, fire suppression)',
        'Execute health verifications and performance monitoring across AS400 LPAR systems (QSYSOPR, WRKACTJOB, ASP thresholds, LPAR2RRD) and resolve automated Robot alerts',
        'Oversee scheduled production batch jobs and Oracle JD Edwards (JDE E1) queues, resolving abnormal terminations and long-running processes',
        'Manage end-to-end incident lifecycles in ServiceNow, triaging and escalating business-critical P1/P2 issues while providing real-time stakeholder updates',
        'Supervise enterprise backups via Commvault, manage physical tape libraries and offsite transfers, and verify replication across HVR and IBM FlashCopy environments',
        'Troubleshoot warehouse management (WM) servers, conveyor systems, RF scanners, DcLink hosts, and track Snowflake, Tableau, and M365 availability',
        'Validate CAB-approved production changes against rollback plans and produce shift Operations Status Reports'
      ]
    },
    {
      role: 'Support Engineer',
      company: 'Techants Solutions',
      companyUrl: 'https://techants.com.au',
      location: 'Australia · Remote',
      period: 'Feb 2024 – Aug 2026',
      achievements: [
        'Administered and optimized SentinelOne, Bitdefender, Datto AV, and Datto EDR across client endpoints, maintaining >99% threat coverage',
        'Managed end-to-end phishing simulation and security awareness programs via BullPhish ID, reducing simulated click rates',
        'Executed monthly patch management cycles using Datto RMM, remediating vulnerabilities across 100+ endpoints per cycle',
        'Managed full incident lifecycle in Autotask PSA from triage and prioritization to escalation and SLA-compliant resolution',
        'Administered Active Directory and Azure AD/Entra ID: provisioning, MFA enforcement, Conditional Access policies, and RBAC',
        'Maintained Windows Server health checks, event log reviews, and IT Glue runbook documentation'
      ]
    },
    {
      role: 'Support Engineer',
      company: 'COBAIT',
      companyUrl: 'https://cobait.com',
      location: 'Dhaka, Bangladesh · Hybrid',
      period: 'Oct 2022 – Dec 2023',
      achievements: [
        'Delivered support for cybersecurity incidents and system issues via ConnectWise Manage, coordinating escalations with detailed documentation',
        'Designed and enforced Group Policy Objects (GPOs) to standardize security configurations and implement CIS-aligned hardening baselines',
        'Administered Microsoft 365 tenants including Exchange Online, Entra ID, Conditional Access, and MFA for 200+ users',
        'Leveraged NinjaRMM for proactive endpoint monitoring with automated alerting to reduce unplanned downtime',
        'Managed Acronis Backup for servers and workstations; verified backup integrity and tested restores against business continuity SLAs',
        'Supported secure remote access solutions (VPN, Terminal Services) across distributed client environments'
      ]
    },
    {
      role: 'Associate',
      company: 'Quantanite',
      companyUrl: 'https://www.quantanite.com',
      location: 'Dhaka, Bangladesh · On-site',
      period: 'Jan 2021 – Sep 2022',
      achievements: [
        'Performed data processing and data entry within the Data Processing department, maintaining accuracy across large record volumes',
        'Carried out content moderation to ensure information met quality and compliance standards',
        'Reported progress and operational issues directly to supervisors and management'
      ]
    }
  ],
  projects: [
    {
      slug: 'automated-systems-telemetry-identity-auditing',
      title: 'Entra ID Telemetry & Identity Auditing Framework',
      category: 'Cloud',
      description: 'Automated Systems Telemetry & Identity Auditing Framework for Microsoft Entra ID via Graph REST APIs.',
      tech: ['PowerShell', 'Microsoft Entra ID', 'Graph REST API', 'Identity Auditing', 'Telemetry'],
      link: 'https://github.com/hrana36/Automated-Systems-Telemetry-Identity-Auditing-Framework'
    },
    {
      slug: 'cloud-iam-attack-path-graph',
      title: 'Cloud IAM Attack Path Graph',
      category: 'Cloud',
      description: 'Multi-Cloud Graph-Theoretic Privilege Escalation and Lateral Movement Pathfinding Engine.',
      tech: ['Python', 'Multi-Cloud IAM', 'Graph Theory', 'Privilege Escalation', 'Lateral Movement'],
      link: 'https://github.com/hrana36/cloud-iam-attack-path-graph'
    },
    {
      slug: 'smt-iam-policy-prover',
      title: 'SMT IAM Policy Prover',
      category: 'Cloud',
      description: 'Automated Formal Verification and Reachability Analysis of Multi-Cloud Access Control Policies using Microsoft Z3.',
      tech: ['Python', 'Microsoft Z3', 'SMT Solver', 'Formal Verification', 'IAM Policies'],
      link: 'https://github.com/hrana36/smt-iam-policy-prover'
    },
    {
      slug: 'ebpf-container-sentinel',
      title: 'eBPF Container Sentinel',
      category: 'Endpoint',
      description: 'Low-Overhead In-Kernel Observability and Security Telemetry Engine for Containerized Workloads using eBPF and Ring Buffers.',
      tech: ['Python', 'eBPF', 'Ring Buffers', 'Kernel Telemetry', 'Container Security'],
      link: 'https://github.com/hrana36/ebpf-container-sentinel'
    },
    {
      slug: 'internet-pqc-tls-measurement',
      title: 'Internet PQC & ECH TLS Measurement',
      category: 'Network',
      description: 'High-Throughput Asynchronous Telemetry & Empirical Measurement of Post-Quantum Cryptography (ML-KEM / X25519Kyber768) and Encrypted Client Hello (ECH) Adoption.',
      tech: ['Python', 'Post-Quantum TLS', 'ML-KEM / Kyber768', 'ECH', 'Async Telemetry'],
      link: 'https://github.com/hrana36/internet-pqc-tls-measurement'
    },
    {
      slug: 'differential-protocol-fuzzer',
      title: 'Differential Protocol Fuzzer',
      category: 'Network',
      description: 'Coverage and Grammar-Guided Differential Fuzzer for Isolating Protocol Parser Desynchronization and Vulnerabilities.',
      tech: ['Python', 'Differential Fuzzing', 'Grammar-Guided', 'Protocol Parsers', 'Vulnerability Research'],
      link: 'https://github.com/hrana36/differential-protocol-fuzzer'
    },
    {
      slug: 'byzantine-chaos-raft',
      title: 'Byzantine Chaos Raft Harness',
      category: 'Network',
      description: 'Asymmetric Network Partition & Byzantine Fault-Injection Harness for Distributed Raft Consensus Engines.',
      tech: ['Python', 'Raft Consensus', 'Chaos Engineering', 'Fault Injection', 'Distributed Systems'],
      link: 'https://github.com/hrana36/byzantine-chaos-raft'
    },
    {
      slug: 'telemetry-ueba-anomaly-detector',
      title: 'Telemetry UEBA Anomaly Detector',
      category: 'SecOps',
      description: 'Unsupervised Enterprise Telemetry & Identity Anomaly Detection Engine via Dual-Ensemble Isolation Forest and PCA Reconstruction.',
      tech: ['Python', 'UEBA', 'Isolation Forest', 'PCA', 'Anomaly Detection'],
      link: 'https://github.com/hrana36/telemetry-ueba-anomaly-detector'
    },
    {
      slug: 'llm-agent-privilege-firewall',
      title: 'LLM Agent Privilege Firewall',
      category: 'SecOps',
      description: 'Deterministic Runtime Guardrails, Capability Sandboxing, and Semantic Drift Defense for Autonomous LLM Tool Execution.',
      tech: ['Python', 'AI Security', 'Runtime Guardrails', 'Capability Sandboxing', 'LLM Agents'],
      link: 'https://github.com/hrana36/llm-agent-privilege-firewall'
    },
    {
      slug: 'adversarial-rag-poisoning-bench',
      title: 'Adversarial RAG Poisoning Benchmark',
      category: 'SecOps',
      description: 'Adversarial Corpus Poisoning and Robust Retrieval Evaluation Benchmark for Retrieval-Augmented Generation (RAG).',
      tech: ['Python', 'RAG Security', 'Adversarial ML', 'Retrieval Evaluation', 'AI Red Teaming'],
      link: 'https://github.com/hrana36/adversarial-rag-poisoning-bench'
    },
    {
      slug: 'claude-os',
      title: 'ClaudeOS Enterprise Toolkit',
      category: 'SecOps',
      description: 'Modular open-source toolkit featuring Claude skills, domain knowledge graphs, and enterprise templates.',
      tech: ['PowerShell', 'Knowledge Graphs', 'AI Workflows', 'Enterprise Templates', 'Automation'],
      link: 'https://github.com/hrana36/ClaudeOS'
    },
    {
      slug: 'secure-network-segmentation',
      title: 'Secure Network Segmentation & Firewall Lab',
      category: 'Network',
      description: 'Design a segmented network with a firewall and validate access.',
      tech: ['pfSense', 'OPNsense', 'VLANs', 'Firewall Rules', 'Network Segmentation'],
      link: 'https://github.com/hrana36/secure-network-segmentation'
    },
    {
      slug: 'server-hardening',
      title: 'Server Hardening & Baseline Configuration',
      category: 'Endpoint',
      description: 'Apply CIS benchmarks to secure Windows or Linux systems and verify reduced vulnerabilities.',
      tech: ['CIS Benchmarks', 'Group Policy (GPO)', 'Linux Hardening', 'Vulnerability Auditing'],
      link: 'https://github.com/hrana36/server-hardening-baseline'
    },
    {
      slug: 'endpoint-monitoring',
      title: 'Endpoint Monitoring & EDR Deployment',
      category: 'Endpoint',
      description: 'Deploy an open-source EDR solution and detect suspicious endpoint behavior.',
      tech: ['Wazuh', 'EDR', 'Endpoint Security', 'Sysmon', 'Threat Detection'],
      link: 'https://github.com/hrana36/endpoint-monitoring-edr'
    },
    {
      slug: 'automated-patching',
      title: 'Automated Patching & Configuration Management',
      category: 'Endpoint',
      description: 'Automate OS patching and security configuration enforcement across systems.',
      tech: ['Ansible', 'Datto RMM', 'Ninja RMM', 'PowerShell', 'Patch Management'],
      link: 'https://github.com/hrana36/automated-patching-config'
    },
    {
      slug: 'cloud-hardening',
      title: 'Cloud Environment Hardening & Monitoring',
      category: 'Cloud',
      description: 'Build and monitor a secure AWS or Azure environment using native security services.',
      tech: ['AWS Security Hub', 'Azure Entra ID', 'IAM Hardening', 'CloudTrail', 'GuardDuty'],
      link: 'https://github.com/hrana36/cloud-hardening-monitoring'
    },
    {
      slug: 'vulnerability-scanning',
      title: 'Vulnerability Scanning & Remediation Pipeline',
      category: 'SecOps',
      description: 'Scan systems for vulnerabilities, remediate findings, and validate fixes through rescanning.',
      tech: ['Nessus', 'OpenVAS', 'Vulnerability Assessment', 'Remediation tracking'],
      link: 'https://github.com/hrana36/vulnerability-scanning-pipeline'
    },
    {
      slug: 'network-ids-ips',
      title: 'Network IDS/IPS Deployment & Tuning',
      category: 'Network',
      description: 'Deploy and tune IDS rules to detect attacks while minimizing false positives.',
      tech: ['Snort', 'Suricata', 'IDS/IPS', 'Rule Tuning', 'Packet Analysis'],
      link: 'https://github.com/hrana36/network-ids-ips'
    },
    {
      slug: 'siem-implementation',
      title: 'SIEM Implementation & Log Management',
      category: 'SecOps',
      description: 'Centralize logs and configure security alerts using a SIEM platform.',
      tech: ['ELK Stack', 'Wazuh SIEM', 'Syslog', 'Log Parsing', 'Security Alerting'],
      link: 'https://github.com/hrana36/siem-log-management'
    },
    {
      slug: 'container-security',
      title: 'Container Security: Image Scanning & Hardening',
      category: 'Cloud',
      description: 'Scan and harden Docker images to reduce container vulnerabilities.',
      tech: ['Docker', 'Trivy', 'Image Hardening', 'Container Security', 'CI/CD security'],
      link: 'https://github.com/hrana36/container-security-hardening'
    },
    {
      slug: 'active-directory-security',
      title: 'Active Directory Security Lab',
      category: 'Endpoint',
      description: 'Deploy and secure an AD domain using Group Policy and auditing best practices.',
      tech: ['Active Directory', 'GPO Hardening', 'LDAP Security', 'Auditing Policy', 'Kerberos Hardening'],
      link: 'https://github.com/hrana36/active-directory-security-lab'
    },
    {
      slug: 'phishing-risk-analyzer',
      title: 'Phishing Risk & Susceptibility Analyzer',
      category: 'SecOps',
      description: 'Analyze email headers and simulate phishing susceptibility score evaluation.',
      tech: ['Python', 'Email Security', 'Phishing Simulation', 'Header Analysis', 'Risk Assessment'],
      link: 'https://github.com/hrana36/phishing-risk-analyzer'
    },
    {
      slug: 'client-side-security-suite',
      title: 'Client-Side Security Suite',
      category: 'SecOps',
      description: 'Browser-based utility toolbox for cryptographic hash generation, password strength analyzer, and SSL checks.',
      tech: ['React', 'Cryptography', 'Client-Side Security', 'SSL Audit', 'Web Utilities'],
      link: 'https://github.com/hrana36/client-side-toolbox'
    }
  ],
  educationAndCertifications: {
    certifications: [
      {
        name: 'Meta Front-End Developer Professional Certificate (Meta)',
        date: 'July 2026',
        credentialId: 'CIIZGBQ7PQJH',
        url: 'https://www.coursera.org/account/accomplishments/specialization/CIIZGBQ7PQJH'
      },
      {
        name: 'Microsoft Certified: Azure Administrator Associate (AZ-104)',
        date: 'May 2026',
        credentialId: '0A7978-527TB1',
        url: 'https://learn.microsoft.com/api/credentials/share/en-us/hrana36/905350CF839DE8BE?sharingId=3471F03E37FD9D1A'
      },
      {
        name: 'Microsoft Cybersecurity Analyst Specialization (Coursera)',
        date: 'December 2025',
        credentialId: 'GTLZYAVJFR81',
        url: 'https://www.coursera.org/account/accomplishments/specialization/GTLZYAVJFR81'
      },
      {
        name: 'Microsoft 365 Certified: Endpoint Administrator Associate (MD-102)',
        date: 'May 2024',
        credentialId: '4D6346B6185D668B',
        url: 'https://learn.microsoft.com/api/credentials/share/en-us/hrana36/4D6346B6185D668B?sharingId=3471F03E37FD9D1A'
      },
      {
        name: 'Google IT Support Specialization (Coursera)',
        date: 'January 2021',
        credentialId: 'VLE2JXSZWF8H',
        url: 'https://www.coursera.org/account/accomplishments/specialization/certificate/VLE2JXSZWF8H'
      },
      {
        name: 'Python 3 Programming Specialization (Coursera)',
        date: 'November 2020',
        credentialId: 'NNP427FEWB4S',
        url: 'https://www.coursera.org/account/accomplishments/specialization/certificate/NNP427FEWB4S'
      }
    ],
    education: [
      {
        degree: 'Bachelor of Science in Computer Science (Hons)',
        institution: 'Al Madinah International University',
        institutionUrl: 'https://www.mediu.edu.my/',
        location: 'Kuala Lumpur, Malaysia',
        year: '2020',
        cgpa: '3.57'
      },
      {
        degree: 'Higher Secondary School Certificate',
        institution: 'St. Joseph Higher Secondary School',
        institutionUrl: 'https://www.sjs.edu.bd/',
        location: 'Mohammadpur, Dhaka',
        year: '2014',
        gpa: '4.90'
      },
      {
        degree: 'Secondary School Certificate',
        institution: 'Mirpur Bangla High School',
        institutionUrl: 'https://mbsc.edu.bd/',
        location: 'Mirpur, Dhaka',
        year: '2012',
        gpa: '5.00'
      }
    ]
  },
  contact: {
    email: 'hrana36@gmail.com',
    phone: '+8801621892727',
    linkedin: 'https://www.linkedin.com/in/hrana36/',
    github: 'https://github.com/hrana36'
  }
};