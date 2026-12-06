export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  category: string;
};

export const blogPosts: BlogPost[] = [
  {
    slug: 'entra-id-graph-api-identity-auditing',
    title: '[IAM-RUN-26-06] Auditing Microsoft Entra ID via Graph REST APIs',
    excerpt: 'Practical PowerShell and Microsoft Graph patterns to detect stale privileged accounts, risky app consents, and MFA gaps.',
    date: '2026-11-28',
    severity: 'HIGH',
    category: 'Identity & IAM',
    content: 'Manual portal checks do not scale across enterprise Entra ID tenants. Automating identity telemetry via Microsoft Graph REST APIs surfaces hidden risks early:\n\n1. Audit Privileged Role Assignments: Query /roleManagement/directory/roleAssignments to flag permanent Global Admin or Privileged Role Admin assignments that should use PIM just-in-time activation.\n2. Detect Over-Permissioned Enterprise Apps: Inspect /servicePrincipals and /oauth2PermissionGrants for Mail.ReadWrite, Directory.ReadWrite.All, or offline_access granted tenant-wide.\n3. Verify Authentication Methods Coverage: Pull /reports/authenticationMethods/userRegistrationDetails to identify accounts still relying on SMS/voice instead of FIDO2 or Authenticator number matching.\n4. Track Stale Guest & Service Accounts: Flag accounts with signInActivity.lastSignInDateTime older than 60 days and disable them automatically.'
  },
  {
    slug: 'cloud-iam-attack-path-least-privilege',
    title: '[CLD-ADV-26-07] Eliminating Cloud IAM Privilege Escalation Paths',
    excerpt: 'How attackers chain seemingly harmless IAM permissions (PassRole, AssumeRole, UpdatePolicy) into full-tenant takeover—and how to break the graph.',
    date: '2026-11-15',
    severity: 'HIGH',
    category: 'Cloud Security',
    content: 'Individual IAM policies often look safe in isolation while forming lethal escalation chains when combined across roles and accounts:\n\n1. Watch High-Risk Permission Pairs: iam:PassRole combined with ec2:RunInstances, lambda:CreateFunction, or glue:CreateDevEndpoint allows indirect privilege escalation.\n2. Restrict Cross-Account Trust Policies: Always require aws:PrincipalOrgID or explicit ExternalId conditions on sts:AssumeRole trust relationships.\n3. Enforce Permission Boundaries: Attach IAM Permission Boundaries to developer and CI/CD roles so even role-creation permissions cannot exceed a defined ceiling.\n4. Validate with Graph & SMT Analysis: Model IAM policies as a directed reachability graph or SMT constraints to prove critical assets are unreachable from untrusted identities.'
  },
  {
    slug: 'ebpf-container-runtime-observability',
    title: '[SYS-RUN-26-08] Low-Overhead Container Telemetry with eBPF',
    excerpt: 'Using eBPF tracepoints and ring buffers to catch container escapes, unexpected execve calls, and outbound C2 sockets without heavy sidecars.',
    date: '2026-10-22',
    severity: 'MEDIUM',
    category: 'Container Security',
    content: 'Traditional user-space agents struggle to keep up with ephemeral containers. Kernel-level eBPF hooks provide tamper-resistant visibility with minimal CPU overhead:\n\n1. Hook Process Execution (sched_process_exec): Alert whenever a production container spawns unexpected binaries like curl, wget, nc, or bash after startup.\n2. Monitor Namespace & Capability Changes: Watch sys_enter_setns and sys_enter_unshare syscalls to detect container escape attempts.\n3. Track Outbound Socket Connections: Attach to tcp_v4_connect / tcp_v6_connect to correlate container PIDs with anomalous egress IPs and DNS lookups.\n4. Use Ring Buffers Over Perf Buffers: Prefer BPF_MAP_TYPE_RINGBUF on Linux 5.8+ for lower memory overhead and ordered event delivery.'
  },
  {
    slug: 'post-quantum-tls-ech-readiness',
    title: '[NET-ADV-26-09] Preparing Infrastructure for Post-Quantum TLS & ECH',
    excerpt: 'Checklist for testing ML-KEM (X25519Kyber768) hybrid key exchange and Encrypted Client Hello (ECH) across edge proxies and firewalls.',
    date: '2026-10-05',
    severity: 'LOW',
    category: 'Network Security',
    content: 'Harvest-now, decrypt-later threats make Post-Quantum Cryptography (PQC) readiness urgent for long-lived sensitive traffic:\n\n1. Enable Hybrid Key Exchange: Configure TLS 1.3 termination (Cloudflare, NGINX, OpenSSL 3.5+) to support X25519MLKEM768 / X25519Kyber768 alongside classical X25519.\n2. Check Middlebox & DPI Compatibility: Larger ClientHello packets from PQC key shares can trigger fragmentation or drops on legacy firewalls—test MTU and stateful inspection rules before enforcing.\n3. Evaluate Encrypted Client Hello (ECH): ECH encrypts the SNI extension to prevent passive traffic fingerprinting, though enterprise SSL inspection proxies must explicitly handle ECH outer SNI policies.\n4. Inventory Weak Cipher Suites: Audit all external endpoints to retire TLS 1.0/1.1 and RSA key exchange.'
  },
  {
    slug: 'email-authentication-spf-dkim-dmarc-triage',
    title: '[SEC-RUN-26-10] Troubleshooting SPF, DKIM & DMARC Without Breaking Mail',
    excerpt: 'Step-by-step runbook for diagnosing 10-DNS-lookup SPF limits, aligned DKIM selectors, and safely moving DMARC from p=none to p=reject.',
    date: '2026-09-18',
    severity: 'HIGH',
    category: 'Email Security',
    content: 'Misconfigured email authentication either lets spoofing slip through or silently drops legitimate invoices and alerts:\n\n1. Stay Under the 10-Lookup SPF Limit: Every include, a, mx, ptr, and redirect mechanism consumes a DNS lookup. Flatten redundant includes or move marketing senders onto dedicated subdomains.\n2. Verify DKIM Alignment: Ensure the d= domain in the DKIM-Signature header matches the visible From: domain (relaxed or strict alignment) for every SaaS sender (M365, Zendesk, SendGrid).\n3. Roll Out DMARC Gradually: Start with v=DMARC1; p=none; rua=mailto:dmarc@domain.com, review aggregate XML reports for 2-4 weeks, then step to p=quarantine; pct=25 -> 100 before enforcing p=reject.\n4. Enable BIMI & MTA-STS: Once at p=reject, publish MTA-STS policies to enforce TLS in transit for inbound SMTP.'
  },
  {
    slug: 'securing-llm-agents-and-rag-pipelines',
    title: '[SEC-ADV-26-11] Guardrails for Enterprise LLM Agents & RAG Pipelines',
    excerpt: 'Defending AI copilots against indirect prompt injection, RAG corpus poisoning, and over-privileged tool execution.',
    date: '2026-08-29',
    severity: 'HIGH',
    category: 'AI Security',
    content: 'Connecting LLMs to internal tickets, emails, and admin APIs introduces new privilege-escalation boundaries:\n\n1. Treat Retrieved Documents as Untrusted Input: Indirect prompt injections hidden in emails, PDFs, or web pages can hijack agent tool calls—isolate untrusted context from system instructions.\n2. Enforce Deterministic Capability Sandboxing: Never rely solely on system prompts to restrict actions. Enforce hard schema validation, allowlists, and human-in-the-loop approval for state-changing tools.\n3. Scope Credentials Per User (OBO): Run RAG retrieval and tool calls with the invoking user\'s least-privilege OAuth token, never a shared service-wide admin key.\n4. Audit Corpus Integrity: Hash and sign indexed knowledge-base documents and monitor retrieval anomalies for corpus poisoning.'
  },
  {
    slug: 'siem-ueba-alert-tuning-playbook',
    title: '[SEC-RUN-26-12] Reducing SIEM Alert Fatigue with UEBA Baselines',
    excerpt: 'Practical techniques to tune Wazuh/ELK rules, suppress noisy false positives, and surface true anomalous identity and endpoint behavior.',
    date: '2026-08-10',
    severity: 'MEDIUM',
    category: 'SecOps & SIEM',
    content: 'An un-tuned SIEM generates thousands of low-value alerts that mask real intrusions. Focus on high-signal correlation:\n\n1. Normalize & Enrich Before Alerting: Parse Sysmon, Entra ID, and firewall logs into a unified schema (ECS/OCSF) and tag assets by criticality (Tier 0 DC vs standard workstation).\n2. Correlate Impossible Travel with Token Context: Filter out VPN/mobile carrier hops by checking ASN, device compliance state, and MFA claim freshness before paging.\n3. Detect Living-off-the-Land (LotL) Chains: Alert on parent-child anomalies (e.g., winword.exe -> powershell.exe -enc, or wmiprvse.exe -> certutil.exe) rather than standalone admin tool usage.\n4. Review Top-10 Noisy Rules Weekly: Measure true-positive rate per rule and convert chronic false positives into contextual enrichment.'
  },
  {
    slug: 'securing-m365-tenant-best-practices',
    title: '[SEC-ADV-26-01] Securing Microsoft 365 Tenant: Modern Best Practices',
    excerpt: 'Detailed threat analysis and configuration settings for harding M365 environments against phishing campaigns and token hijacking.',
    date: '2026-06-12',
    severity: 'HIGH',
    category: 'M365 Security',
    content: 'Microsoft 365 environments are primary targets for malicious actors. Securing them requires a multi-layered defense-in-depth approach:\n\n1. Enforce Phishing-Resistant MFA (using FIDO2 keys or Microsoft Authenticator number matching).\n2. Block legacy authentication protocols to eliminate password spray vulnerabilities.\n3. Configure strict Conditional Access Policies restricting login locations to corporate VPN boundaries.\n4. Enable auditing logs and configure real-time alert triggers for anomalous admin actions.'
  },
  {
    slug: 'active-directory-hardening-best-practices',
    title: '[SEC-ADV-26-03] Active Directory Hardening: CIS Benchmark Implementation',
    excerpt: 'Standard operating procedures for configuring Group Policy Objects to enforce credential protection and disable insecure protocols.',
    date: '2026-06-02',
    severity: 'HIGH',
    category: 'AD Hardening',
    content: 'Securing Active Directory is fundamental to enterprise networks. Implement the following GPO hardening policies:\n\n1. Disable LLMNR and NetBIOS to prevent local credential interception (responder attacks).\n2. Restrict NTLM authentication and enforce SMB Signing and SMB Encryption to prevent relay attacks.\n3. Enforce LSA protection and enable Credential Guard on supported Windows endpoints to secure LSASS memory.\n4. Separate administrative accounts using the tier administration model (Tier 0, Tier 1, Tier 2).'
  },
  {
    slug: 'deploying-sentinelone-enterprise-endpoints',
    title: '[SEC-RUN-26-02] Deploying SentinelOne Across Enterprise Nodes',
    excerpt: 'Configuration runbook for automating the installation and tuning of SentinelOne EDR agents in Windows Server domains.',
    date: '2026-05-18',
    severity: 'MEDIUM',
    category: 'EDR Deployment',
    content: 'Automating Endpoint Detection and Response (EDR) agent deployment ensures compliance across all corporate systems. This runbook details deploying SentinelOne agents via Group Policy Objects (GPOs) and RMM platforms:\n\n- Extract the S1 site token and configure the MSI installer flags.\n- Define active response configurations (Protect vs Detect modes).\n- Set up exclusion policies to prevent conflicts with legacy system utilities.'
  },
  {
    slug: 'rmm-patching-automation-best-practices',
    title: '[SYS-RUN-26-04] Automating Patch Management & Compliance Audits',
    excerpt: 'Automating patch cycles for third-party applications and OS hotfixes using RMM policy monitoring.',
    date: '2026-05-30',
    severity: 'MEDIUM',
    category: 'RMM Automation',
    content: 'Inconsistent patching is a primary vector for server exploit payloads. Establish proactive patch cycles:\n\n- Categorize servers into separate reboot cycles (Staging, Production Tier A, Production Tier B).\n- Automate third-party updates (Chrome, Adobe, Zoom) using RMM software management policies.\n- Write daily scripting checks to report devices with missing critical security hotfixes older than 14 days.\n- Integrate automatic rollback checks for failed patches.'
  },
  {
    slug: 'securing-network-perimeter-firewall-hardening',
    title: '[NET-ADV-26-05] Perimeter Firewall Hardening & Network Port Auditing',
    excerpt: 'Auditing and securing firewall access control rules to block common lateral movement vectors.',
    date: '2026-04-25',
    severity: 'LOW',
    category: 'Network Security',
    content: 'Minimizing external and internal port exposure reduces the opportunity for unauthorized network reconnaissance and pivoting:\n\n1. Enforce strict outbound firewall rules (deny all by default, explicitly allow required egress ports).\n2. Block SMB (Port 445), LDAP (Port 389/636), and RDP (Port 3389) across public-facing interfaces.\n3. Implement network segmentation to isolate operational zones from corporate client subnets.\n4. Deploy intrusion prevention signatures (IPS) to detect active vulnerability scanning probes.'
  }
];
