import { claims } from "@/content/claims";

export interface BlogPost {
  id: number;
  featured?: boolean;
  category: string;
  /** Day on which the facts were last checked. */
  date: string;
  /** Shown only when the author is confirmed, see src/content/claims.ts. */
  author: string;
  title: string;
  excerpt: string;
  tags: string[];
  /** Our own HTML. It is shown as it is, so never put text from outside in here. */
  content: string;
  sources: { label: string; url: string }[];
}

export const blogPosts: BlogPost[] = [
  {
    id: 1,
    featured: true,
    category: "Agentic AI",
    date: "Dec 24, 2026",
    author: "David Kimani",
    title: "AI Agents in Physical Security: The Future is Autonomous",
    excerpt: "What AI agents can do for cameras, alarms and control rooms, and where people still have to decide.",
    tags: ["AI", "Automation", "Security"],
    content: `
      <h2>The Evolution of Physical Security</h2>
      <p>Physical security has long relied on people who watch, alarms that go off and guards who respond. Video analytics and AI agents add something new: software that watches many cameras at once and starts the next step by itself.</p>

      <h2>What are Agentic AI Systems?</h2>
      <p>An AI agent is software that takes in what is happening, decides on a next step and carries it out within limits that people set. Ordinary automation follows one fixed rule, such as "if this door opens at night, sound the alarm". An agent can combine several signals, for example a door, a camera and a badge reader, before it acts.</p>

      <h2>What They Can Help With</h2>
      <ul>
        <li>Detecting people or vehicles where nobody should be</li>
        <li>Pointing out unusual access, such as a badge used in the middle of the night</li>
        <li>Sending the right camera picture to the control room together with the alarm</li>
        <li>Writing the first draft of the incident log</li>
      </ul>

      <h2>Test It on Your Site</h2>
      <p>What a system can detect depends on the camera, its position, the distance and the weather. Test it with your own cameras, by day and by night, before anyone relies on the alerts.</p>

      <h2>People Stay in Charge</h2>
      <p>Kenya's Data Protection Act gives people the right not to be subject to a decision based only on automated processing if it affects them legally or significantly (section 35). Before you use biometric data, or watch public areas on a large scale, you need a data protection impact assessment.</p>
      <p>Attackers use AI too. The Communications Authority of Kenya reports more convincing phishing and a rise in fraud with deepfakes. Protect cameras and agents like any other computer on your network.</p>

      <p><strong>Key Takeaway:</strong> Agentic AI does not replace security professionals. It takes over the constant watching, so that people can concentrate on the decisions.</p>
    `,
    sources: [
      { label: "Axis Communications: Thermal cameras, white paper", url: "https://whitepapers.axis.com/download/wp_thermal_cameras_t10170984_2501.pdf" },
      { label: "Data Protection Act, No. 24 of 2019", url: "https://www.odpc.go.ke/wp-content/uploads/2024/02/TheDataProtectionAct__No24of2019.pdf" },
      { label: "Data Protection (General) Regulations, 2021", url: "https://www.odpc.go.ke/wp-content/uploads/2024/03/THE-DATA-PROTECTION-GENERAL-REGULATIONS-2021-1.pdf" },
      { label: "Communications Authority of Kenya: Cybersecurity Report, April to June 2026", url: "https://www.ca.go.ke/sites/default/files/2026-07/Cyber%20Security%20Report%20Q4%202025-2026_1.pdf" },
    ],
  },
  {
    id: 2,
    category: "Cybersecurity",
    date: "Dec 24, 2026",
    author: "Sarah Ochieng",
    title: "Zero Trust Architecture for Kenyan Enterprises",
    excerpt: "What zero trust means, why it matters for Kenyan businesses, and how to start step by step.",
    tags: ["Zero Trust", "Enterprise"],
    content: `
      <h2>The Traditional Model No Longer Fits</h2>
      <p>For decades, many networks worked on a simple assumption: trust everything inside, check everything outside. Remote work, cloud services and stolen passwords have blurred that line.</p>

      <h2>Understanding Zero Trust</h2>
      <p>Zero trust gives no person or device trust just because of where it is. The US standards institute NIST puts it like this: there is no implicit trust based on network location, and both the user and the device are checked before they get a connection to a resource. The short version is "never trust, always verify".</p>

      <h2>Why It Matters in Kenya</h2>
      <p>Kenya's national cyber security centre detected about 2.36 billion threat events between April and June 2026. That was 30 percent fewer than in the three months before, but still a very large number. Zero trust is one of the measures its report recommends.</p>

      <h2>Five Areas to Work On</h2>
      <p>The US agency CISA divides zero trust into five areas:</p>
      <p><strong>1. Identity:</strong> Use multi-factor authentication for every account, starting with administrators.</p>
      <p><strong>2. Devices:</strong> Know every device, keep it updated and protect it.</p>
      <p><strong>3. Networks:</strong> Split the network so that an intruder cannot move around freely.</p>
      <p><strong>4. Applications and workloads:</strong> Give people access only to what their work needs.</p>
      <p><strong>5. Data:</strong> Know where your sensitive data is, and encrypt it in transit and at rest.</p>

      <h2>Start Small</h2>
      <p>Zero trust is not a product that you buy once. It is a gradual change. Begin with multi-factor authentication and your most important systems, and go on from there.</p>

      <p><strong>Conclusion:</strong> Zero trust does not stop every attack. It makes a stolen password less useful and limits how far an intruder gets.</p>
    `,
    sources: [
      { label: "NIST SP 800-207: Zero Trust Architecture", url: "https://csrc.nist.gov/pubs/sp/800/207/final" },
      { label: "CISA: Zero Trust Maturity Model", url: "https://www.cisa.gov/zero-trust-maturity-model" },
      { label: "Communications Authority of Kenya: Cybersecurity Report, April to June 2026", url: "https://www.ca.go.ke/sites/default/files/2026-07/Cyber%20Security%20Report%20Q4%202025-2026_1.pdf" },
    ],
  },
  {
    id: 3,
    category: "Physical Security",
    date: "Dec 24, 2026",
    author: "James Mwangi",
    title: "Executive Protection in High-Risk Environments",
    excerpt: "What good close protection looks like: planning, discretion and properly registered people.",
    tags: ["Executive", "Close Protection"],
    content: `
      <h2>More Than Muscle</h2>
      <p>Executive protection in high-risk environments takes more than strength. It takes information, cultural awareness, sound judgment and careful planning.</p>

      <h2>Understanding the Threat Environment</h2>
      <p>Risks differ from place to place and change quickly. For Kenya, the travel advice of the UK government names, among others:</p>
      <ul>
        <li>Terrorism</li>
        <li>Kidnapping, above all near the border with Somalia</li>
        <li>Armed robbery and carjacking</li>
        <li>Protests that can turn violent</li>
      </ul>
      <p>Check current advice before every trip, not once a year.</p>

      <h2>Core Principles of Executive Protection</h2>
      <p><strong>Prevention:</strong> Collect information and visit places in advance.</p>
      <p><strong>Preparation:</strong> Plan for more than one scenario.</p>
      <p><strong>Presence:</strong> Be visible or discreet, whichever the situation needs.</p>
      <p><strong>Professionalism:</strong> Work with trained people who respond in proportion.</p>

      <h2>What a Good Plan Covers</h2>
      <ul>
        <li>Routes, with alternatives</li>
        <li>The security of each venue</li>
        <li>The people who will be near the client</li>
        <li>Contacts and steps for an emergency</li>
      </ul>

      <h2>Check Who You Hire</h2>
      <p>Private security in Kenya is regulated by the Private Security Regulatory Authority under an Act of 2016. Firms and guards have to be registered. Ask to see the registration before you sign.</p>

      <p><strong>Success Metric:</strong> The best executive protection is hardly noticed. The client is safe and the working day goes on.</p>
    `,
    sources: [
      { label: "UK government: Travel advice for Kenya, safety and security", url: "https://www.gov.uk/foreign-travel-advice/kenya/safety-and-security" },
      { label: "Private Security Regulation Act, No. 13 of 2016", url: "https://new.kenyalaw.org/akn/ke/act/2016/13" },
      { label: "The Star: Regulator cracks down on illegal security firms, March 2026", url: "https://www.the-star.co.ke/news/2026-03-28-regulator-cracks-down-on-illegal-security-firms" },
    ],
  },
  {
    id: 4,
    category: "Forensics",
    date: "Dec 24, 2026",
    author: "Dr. Anne Wambui",
    title: "Digital Forensics: Chain of Custody Best Practices",
    excerpt: "How to keep digital evidence intact and documented, so that a court can rely on it.",
    tags: ["Forensics", "Legal"],
    content: `
      <h2>The Importance of Digital Forensics</h2>
      <p>Evidence today is often digital: messages, log files, camera recordings. Digital forensics recovers, preserves and analyzes it, for criminal as well as civil cases.</p>

      <h2>Chain of Custody: The Foundation</h2>
      <p>The chain of custody is the documented path of the evidence from collection to court. A gap in it gives the other side a reason to doubt the evidence.</p>

      <h2>The Critical Elements</h2>
      <p><strong>1. Documentation:</strong> Record everyone who handles the evidence, with time and purpose.</p>
      <p><strong>2. Integrity:</strong> Calculate a hash value, such as SHA-256, when you collect the data and again later. The same value shows that nothing has changed. Do not use older methods such as SHA-1 for this.</p>
      <p><strong>3. Secure Storage:</strong> Keep evidence in a controlled place with an access log.</p>
      <p><strong>4. Transportation:</strong> Seal it and document each transfer.</p>
      <p><strong>5. Analysis:</strong> Work on copies, not on the original.</p>

      <h2>What Kenyan Law Asks For</h2>
      <p>Under section 78A of the Evidence Act, electronic evidence is admissible. How much weight it gets depends on how reliably it was created, stored and kept intact. Section 106B describes a certificate that identifies the record, explains how it was produced and names the device. Courts have often insisted on it, so prepare it early and with a lawyer.</p>

      <h2>Common Pitfalls</h2>
      <ul>
        <li>Working directly on the original device</li>
        <li>Gaps in the record of who had access</li>
        <li>Tools that nobody has tested</li>
        <li>No hash values, or values that nobody compared</li>
      </ul>

      <h2>Conclusion</h2>
      <p>Careful records are not bureaucracy. They are what lets a court trust digital evidence.</p>
    `,
    sources: [
      { label: "Digital Evidence and Electronic Signature Law Review: Electronic evidence in Kenya", url: "https://journals.sas.ac.uk/deeslr/article/download/5280/5112" },
      { label: "NIST SP 800-86: Integrating Forensic Techniques into Incident Response", url: "https://csrc.nist.gov/pubs/sp/800/86/final" },
      { label: "NIST: Policy on hash functions", url: "https://csrc.nist.gov/projects/hash-functions/nist-policy-on-hash-functions" },
      { label: "ISO/IEC 27037: Handling of digital evidence", url: "https://www.iso.org/standard/44381.html" },
    ],
  },
  {
    id: 5,
    category: "Cybersecurity",
    date: "Dec 24, 2026",
    author: "Peter Njoroge",
    title: "Social Engineering Attacks on the Rise in Kenya",
    excerpt: "How scammers in Kenya manipulate people, and what companies and individuals can do about it.",
    tags: ["Social Engineering", "Phishing"],
    content: `
      <h2>The Human Firewall is Under Attack</h2>
      <p>Firewalls and encryption do not help when somebody is talked into opening the door. According to Verizon's 2026 report on data breaches around the world, people played a part in 62 percent of them, for example through a mistake or a trick.</p>

      <h2>What is Social Engineering?</h2>
      <p>Social engineering means manipulating people so that they give away confidential information or do something that harms security. The attacker does not break the system. The attacker persuades its users.</p>

      <h2>Common Tactics</h2>
      <p><strong>Phishing:</strong> Messages that pretend to come from a bank, a mobile money service or an authority, with a link to a false login page.</p>
      <p><strong>Pretexting:</strong> A caller who claims to be from IT support or senior management and asks for a password or a payment.</p>
      <p><strong>Baiting:</strong> A tempting offer, file or USB stick that carries malware.</p>
      <p><strong>Tailgating:</strong> Someone who walks through a secure door behind an employee.</p>

      <h2>The Situation in Kenya</h2>
      <p>The Communications Authority reports a rise in fraud with deepfakes, copied websites and impersonation. Kenyan banks lost about Sh1.9 billion to fraud of all kinds in 2025, up from about Sh1.6 billion the year before.</p>

      <h2>Defense Strategies</h2>
      <p><strong>1. Verify:</strong> Confirm unusual requests for money or data through a second channel, using a number you already know.</p>
      <p><strong>2. Train:</strong> Practise with real examples, including calls and text messages.</p>
      <p><strong>3. Use technology:</strong> Filter email and use multi-factor authentication that resists phishing.</p>
      <p><strong>4. Report:</strong> Make reporting easy and never punish it. Safaricom customers can forward suspicious messages to 333 free of charge.</p>

      <p><strong>Remember:</strong> A person who stops to ask is a strong defense.</p>
    `,
    sources: [
      { label: "Communications Authority of Kenya: Cybersecurity Report, April to June 2026", url: "https://www.ca.go.ke/sites/default/files/2026-07/Cyber%20Security%20Report%20Q4%202025-2026_1.pdf" },
      { label: "Verizon: 2026 Data Breach Investigations Report, summary", url: "https://www.verizon.com/business/resources/executivebriefs/2026-dbir-executive-summary.pdf" },
      { label: "The Standard: Banks lose Sh1.9bn to fraud", url: "https://www.standardmedia.co.ke/business/business/article/2001563125/banks-lose-sh19bn-to-fraud-as-mobile-money-scams-rise" },
      { label: "Safaricom: Fraud awareness", url: "https://safaricom.co.ke/fraud-awareness" },
    ],
  },
  {
    id: 6,
    category: "Physical Security",
    date: "Dec 24, 2026",
    author: "Grace Mutua",
    title: "Securing Nairobi's Construction Sites",
    excerpt: "How to protect large construction sites from theft, vandalism and unauthorized access.",
    tags: ["Construction", "Site Security"],
    content: `
      <h2>Construction Sites: Typical Risks</h2>
      <p>Kenya's construction sector grew by 6.8 percent in 2025, after shrinking slightly the year before. More sites mean more places to protect. Typical risks are:</p>
      <ul>
        <li>Theft of equipment and tools</li>
        <li>Theft of materials such as copper wiring and steel</li>
        <li>Theft of diesel and other fuel</li>
        <li>Trespassing and vandalism</li>
        <li>Accidents involving people who should not be there</li>
      </ul>

      <h2>Why It Costs More Than the Loss</h2>
      <p>A stolen generator or an empty tank can stop a whole crew. The delay may cost more than the item itself.</p>

      <h2>Integrated Security Approach</h2>
      <p><strong>Perimeter:</strong> A solid fence, few gates and control at each of them.</p>
      <p><strong>Surveillance:</strong> Cameras that also work at night, placed where materials and fuel are stored.</p>
      <p><strong>Guarding:</strong> Guards who know the site, patrol at changing times and check deliveries.</p>
      <p><strong>Tracking:</strong> GPS trackers on valuable machines help to find them again.</p>

      <h2>Best Practices</h2>
      <ul>
        <li>Keep an up-to-date list of equipment and materials</li>
        <li>Give everyone on the site an ID badge</li>
        <li>Lock fuel away and record what is used</li>
        <li>Limit access after working hours</li>
        <li>Review every incident and change what did not work</li>
      </ul>

      <h2>Cameras and Data Protection</h2>
      <p>Security cameras record workers and passers-by. In Kenya, operating security CCTV is one of the purposes for which even small companies have to register with the Data Protection Commissioner.</p>

      <p><strong>Plan security before the first delivery arrives. It is harder to add later.</strong></p>
    `,
    sources: [
      { label: "The Standard: Construction sector grows 6.8 per cent", url: "https://www.standardmedia.co.ke/business/article/2001559976/local-firms-eye-sh3-4-trillion-construction-pipeline-as-sector-grows-6-8-per-cent" },
      { label: "Data Protection (Registration of Data Controllers and Data Processors) Regulations, 2021", url: "https://www.odpc.go.ke/wp-content/uploads/2024/03/THE-DATA-PROTECTION-REGISTRATION-OF-DATA-CONTROLLERS-AND-DATA-PROCESSORS-REGULATIONS-2021.pdf" },
    ],
  },
  {
    id: 7,
    category: "Cybersecurity",
    date: "Dec 24, 2026",
    author: "Michael Otieno",
    title: "Network Segmentation Best Practices",
    excerpt: "How to divide a network so that one break-in does not reach everything.",
    tags: ["Network", "Segmentation"],
    content: `
      <h2>The Problem with Flat Networks</h2>
      <p>In a flat network, every device can reach every other one. An attacker who gets into one computer can then try to move on to databases, file servers and control systems.</p>

      <h2>What is Network Segmentation?</h2>
      <p>Segmentation divides a network into smaller parts, each with its own rules. It works like the compartments of a ship: if one floods, the others stay dry.</p>

      <h2>Types of Segmentation</h2>
      <p><strong>Physical:</strong> Separate hardware for separate networks.</p>
      <p><strong>Virtual:</strong> VLANs on shared hardware, with rules for the traffic between them.</p>
      <p><strong>Microsegmentation:</strong> Rules for small groups of systems, or even a single one.</p>

      <h2>Useful Segments</h2>
      <ul>
        <li>Public services that can be reached from the internet (DMZ)</li>
        <li>Offices and workstations</li>
        <li>Servers and databases</li>
        <li>Guest WiFi</li>
        <li>Cameras and other connected devices</li>
      </ul>

      <h2>Step by Step</h2>
      <p><strong>1. Take stock:</strong> List your systems and which of them talk to each other.</p>
      <p><strong>2. Group them:</strong> Sort them by importance and sensitivity.</p>
      <p><strong>3. Set rules:</strong> Allow only the traffic that is needed, and block the rest.</p>
      <p><strong>4. Introduce it:</strong> Start with one group, test it, then go on.</p>
      <p><strong>5. Watch it:</strong> Look out for unusual traffic between segments.</p>

      <h2>What You Gain</h2>
      <ul>
        <li>Attackers find it harder to move through the network</li>
        <li>A break-in is easier to contain</li>
        <li>You see more clearly what happens on your network</li>
      </ul>
      <p>Segmentation does not replace updates, backups or multi-factor authentication. It adds a layer.</p>

      <p><strong>Segmentation is not a one-time project. Check the rules whenever your network changes.</strong></p>
    `,
    sources: [
      { label: "CISA: Layering network security through segmentation", url: "https://www.cisa.gov/sites/default/files/2023-01/layering-network-security-segmentation_infographic_508_0.pdf" },
      { label: "CISA: Microsegmentation in Zero Trust, Part One", url: "https://www.cisa.gov/sites/default/files/2025-07/ZT-Microsegmentation-Guidance-Part-One_508c.pdf" },
    ],
  },
  {
    id: 8,
    category: "Consulting",
    date: "Dec 24, 2026",
    author: "Faith Njeri",
    title: "Kenya Data Protection Act Compliance Guide",
    excerpt: "A short guide to the Kenya Data Protection Act for security firms and their clients.",
    tags: ["Compliance", "KDPA"],
    content: `
      <h2>Understanding the Act</h2>
      <p>The Data Protection Act has been in force since 25 November 2019. The Office of the Data Protection Commissioner (ODPC) enforces it. It can impose an administrative fine of up to Sh5 million or, for a company, up to 1 percent of the previous year's turnover, whichever is lower.</p>

      <h2>Core Principles</h2>
      <p><strong>1. Lawful, fair and transparent:</strong> You need a legal basis, such as consent, a contract or a legal obligation, and people must know about the processing.</p>
      <p><strong>2. Clear purpose:</strong> Collect data for a stated purpose and do not use it for something incompatible.</p>
      <p><strong>3. Only what is needed:</strong> Do not collect more than the purpose requires.</p>
      <p><strong>4. Accurate:</strong> Keep data correct and up to date.</p>
      <p><strong>5. Not longer than necessary:</strong> Delete data that you no longer need.</p>
      <p><strong>6. Protected:</strong> Take suitable security measures, also when data leaves Kenya.</p>

      <h2>For Security Firms Specifically</h2>
      <ul>
        <li><strong>Register.</strong> Small businesses are often exempt, but not when they operate security CCTV systems. A certificate is valid for 24 months.</li>
        <li><strong>Put it in writing.</strong> If you process data for a client, you need a written contract about it.</li>
        <li><strong>Assess high risks first.</strong> Biometric data and large-scale monitoring of public areas need a data protection impact assessment.</li>
        <li><strong>Be ready for a breach.</strong> If there is a real risk of harm, the ODPC must hear of it within 72 hours after you become aware. The people affected must be told in writing within a reasonable time. If you work for a client, tell the client within 48 hours where possible.</li>
      </ul>

      <h2>Key Steps</h2>
      <p><strong>Step 1:</strong> List the personal data you collect, including camera recordings and visitor books.</p>
      <p><strong>Step 2:</strong> Write down why you need it, who sees it and when you delete it.</p>
      <p><strong>Step 3:</strong> Check whether you have to register.</p>
      <p><strong>Step 4:</strong> Update privacy notices, signs and contracts.</p>
      <p><strong>Step 5:</strong> Train your staff and practise what to do after a breach.</p>

      <p><strong>This is general information, not legal advice.</strong> Rules can change, so check with the ODPC or a lawyer.</p>
    `,
    sources: [
      { label: "Data Protection Act, No. 24 of 2019", url: "https://www.odpc.go.ke/wp-content/uploads/2024/02/TheDataProtectionAct__No24of2019.pdf" },
      { label: "Data Protection (General) Regulations, 2021", url: "https://www.odpc.go.ke/wp-content/uploads/2024/03/THE-DATA-PROTECTION-GENERAL-REGULATIONS-2021-1.pdf" },
      { label: "Data Protection (Registration of Data Controllers and Data Processors) Regulations, 2021", url: "https://www.odpc.go.ke/wp-content/uploads/2024/03/THE-DATA-PROTECTION-REGISTRATION-OF-DATA-CONTROLLERS-AND-DATA-PROCESSORS-REGULATIONS-2021.pdf" },
    ],
  },
  {
    id: 9,
    category: "Physical Security",
    date: "Dec 24, 2026",
    author: "Brian Ouma",
    title: "Thermal Imaging in Modern Surveillance",
    excerpt: "What thermal cameras are good at, what they cannot do, and when they are worth it.",
    tags: ["Thermal", "Surveillance"],
    content: `
      <h2>Beyond Visible Light</h2>
      <p>An ordinary camera needs light. A thermal camera does not. It picks up the heat radiation that people, vehicles and objects give off, so it also works in complete darkness.</p>

      <h2>Advantages</h2>
      <ul>
        <li><strong>Works at night:</strong> No lamps are needed to notice a person on the perimeter.</li>
        <li><strong>Hard to hide from:</strong> People stand out from the background, even in shadow or behind light vegetation.</li>
        <li><strong>Good for alarms:</strong> Together with video analytics it can detect intruders automatically.</li>
        <li><strong>More privacy:</strong> The pictures usually do not show who somebody is.</li>
      </ul>

      <h2>Limits You Should Know</h2>
      <ul>
        <li>A thermal picture alone is generally not enough to identify a person. Combine it with an ordinary camera.</li>
        <li>Rain and fog shorten the range. In dense fog there is little advantage left.</li>
        <li>The range depends on the lens and on the difference in temperature. Figures in a data sheet apply to ideal conditions.</li>
      </ul>

      <h2>Where It Makes Sense</h2>
      <p><strong>Long perimeters:</strong> Fences around plants, warehouses and estates.</p>
      <p><strong>Dark sites:</strong> Construction sites and yards without lighting at night.</p>
      <p><strong>Early warning:</strong> The thermal camera raises the alarm, and an ordinary camera shows the details.</p>

      <h2>Before You Buy</h2>
      <p>Ask for a test on your own site, at night and in bad weather. Compare the cost with that of lighting and more ordinary cameras.</p>

      <p><strong>Thermal imaging does not replace ordinary cameras. It tells you where to look.</strong></p>
    `,
    sources: [
      { label: "Axis Communications: Thermal cameras, white paper", url: "https://whitepapers.axis.com/download/wp_thermal_cameras_t10170984_2501.pdf" },
      { label: "FLIR: Can thermal imaging see through fog and rain?", url: "https://www.flir.com/discover/rd-science/can-thermal-imaging-see-through-fog-and-rain/" },
    ],
  },
];

export const getBlogPostById = (id: number): BlogPost | undefined => {
  return blogPosts.find((post) => post.id === id);
};

/** The categories that have an article, in the order of the articles. */
export const getBlogCategories = (): string[] => [...new Set(blogPosts.map((post) => post.category))];

/** Reading time at 200 words a minute. */
export const getReadTime = (post: BlogPost): string => {
  const words = post.content.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min`;
};

export const getAuthor = (post: BlogPost): string =>
  claims.articleAuthors.confirmed ? post.author : "JSecurity";
