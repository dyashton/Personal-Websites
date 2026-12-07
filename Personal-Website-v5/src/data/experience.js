export const education = [
  {
    name: 'University of Tennessee',
    year: '2023 – Present',
    description:
      "Pursuing a B.S. Honors in Computer Science (expected May 2027). Cumulative GPA 3.98. Member of the Chancellor's University Honors and Cook Grand Challenge Engineering Honors programs; Summa Cum Laude Dean's List. Explored research from robotics and computer vision to computational chemistry and multi-agent systems.",
  },
  {
    name: 'Merrol Hyde Magnet School',
    year: '2019 – 2023',
    description:
      'Graduated in 2023 with a 4.0 GPA and six AP classes (four scores of 5). National Honor Society member. Wrestled all four years and captained the team junior and senior year.',
  },
]

export const research = [
  {
    name: 'Oak Ridge National Laboratory',
    position: 'Research Student Intern',
    date: 'May 2026 – Pres.',
    bullets: [
      'Developed and optimized TAMALE (Toolkit for Accelerated Morphological Analysis of Lipid Ensembles), a VMD-based toolkit for membrane trajectory analysis.',
      'Cut membrane trajectory analysis time from ~3 minutes to ~5 seconds (order-of-magnitude speedups vs. Membplugin on thickness, SCD, area-per-lipid, tilt, and interdigitation).',
      'Collaborated with peer interns on GROMACS molecular dynamics workflows for membrane–protein systems, computing structural stability and morphology metrics (APL, SCD, lipid tilt, interdigitation, curvature, contact/SASA).',
    ],
  },
  {
    name: "Dr. Vogiatzis' Group",
    position: 'Undergraduate Research Assistant',
    date: 'May 2025 – Pres.',
    bullets: [
      'Multi-objective RL for molecular discovery: built a REINFORCE fine-tuning pipeline on a TransPharmer SMILES prior for NLRP3-related discovery; showed single-proxy binding-affinity optimization yields reward-hacked chemotypes.',
      'Redesigned objectives with physchem hard gates, batch diversity, and mid-band shortlisting so hits stay chemically usable while improving predicted affinity; benchmarked against GDC-2394 with RDKit (scaffold novelty, validity, diversity).',
      'Integrated a custom XGBoost binding-affinity predictor trained on MD simulation outputs as a high-fidelity reward signal.',
      'Extended the stack to CO₂-capture chemistry with chemistry-informed rewards (basicity, TPSA, PFC, SCScore, amine constraints) and analyzed uncapped-objective failure modes.',
      'Designed a hierarchical chemical tether: multi-channel distance to a reference bank (Morgan / ChemBERTa / Uni-Mol), trained to a novelty shell at radius D* in the policy loss; ran D* ablations and exploration diagnostics.',
      'CO₂ interaction-energy dataset: built an end-to-end SMILES → CREST host → site-seeded CO₂ → constrained xTB → Psi4 r²SCAN-3c pipeline for IE labels; trained Bradley–Terry preference and XGBoost IE surrogates with molecule-grouped CV.',
      'Generative reaction pathway prior: designed an SE(3)-equivariant conditional VAE over Kabsch-aligned reactant→TS deformation fields; Phase-1 bake-offs with ASE + Sella + GFN2-xTB refine and Hessian verification.',
    ],
  },
  {
    name: "Dr. Coble's Lab",
    position: 'Undergraduate Research Assistant',
    date: 'Sept. 2025 – Pres.',
    bullets: [
      'Built HAMMER / Smart Sheet Smith: end-to-end LangGraph multi-agent pipeline (Vision → Tracer → Geometric Judge → Engineer) that turns multi-view sheet-metal drawings into structured geometry and process plans, with iterative judge/meta-optimization until pass.',
      'Implemented multimodal LLM agents (OpenAI / Claude / Gemini), deterministic bend-physics precompute, a React run UI with SSE progress streaming, CadQuery synthetic data generation, and an RDF knowledge graph with LLM extraction/canonicalization.',
      'Integrated knowledge graphs and vector databases into an LLM RAG pipeline (Gemini, LangChain).',
      'Curated a sheet-metal-forming dataset for knowledge-graph and vector-database ingestion.',
    ],
  },
  {
    name: 'AURAS Lab',
    position: 'Undergraduate Research Assistant',
    date: 'Feb. 2025 – Aug. 2025',
    bullets: [
      'Conducted research at the intersection of robotics and computer vision, focusing on image classification, segmentation, and motion planning.',
      'Curated, labeled, and augmented 30,000+ images, boosting model training efficiency and classification accuracy.',
      'Evaluated and implemented Segment Anything Model v2 (SAM2) for advanced image segmentation and key-point querying tasks.',
      'Studied geometric algebra concepts and analyzed their applicability to robot motion planning.',
    ],
  },
  {
    name: "Dr. Zhao's Lab and EPIC Lab",
    position: 'Undergraduate Research Assistant',
    date: 'Mar. 2024 – May 2025',
    bullets: [
      'Literature review for Human–Robot Interaction for both social and physical robots.',
      'Gained experience in ROS for programming quadrupeds (Unitree Go2, Unitree B1).',
      'Designed a study on how senior adults perceive robotic assistance (quantitative/qualitative surveys and an interactive activity).',
      'Developed a classification model with TensorFlow by cleaning, labeling, and preparing raw data.',
    ],
  },
]

export const jobs = [
  {
    name: 'Clayton Homes',
    position: 'Software Engineer Intern',
    date: 'May 2025 – Aug. 2025',
    bullets: [
      'Spearheaded the first AI-powered internal tool: an MCP-based RAG pipeline used by 10,000+ employees.',
      'Designed and developed an MCP-powered AI chatbot with a web UI for tools/servers and custom integrations via AWS Kendra (Confluence, SharePoint, Jira, GitHub).',
      'Hosted the application on AWS: Docker backend on ECS behind an ALB; frontend on S3 + CloudFront; IAM roles/policies; AWS Bedrock for cloud LLMs.',
      'Practiced Agile (sprint planning, tickets, stand-ups).',
    ],
  },
  {
    name: 'Function Solutions',
    position: 'Software Engineer Intern',
    date: 'Nov. 2024 – Mar. 2025',
    bullets: [
      'Designed and developed a HIPAA-compliant medical data tracking system for the Tennessee Department of Correction, securely managing records for 320+ patients.',
      'Implemented JSON Web Tokens and data encryption to safeguard patient information and meet HIPAA standards.',
    ],
  },
  {
    name: 'University of Tennessee Housing',
    position: 'Resident Assistant',
    date: 'Aug. 2024 – May 2025',
    bullets: [
      'Cultivated an inclusive community for 58 upperclassman residents; primary point of contact for peer support and crisis intervention.',
      'Designed and executed 13 educational programs centered on campus learning objectives.',
      'Conducted 50+ intentional 1-on-1 conversations on well-being, academics, and campus resources.',
      'Balanced 20+ hours of weekly on-call responsibilities with coursework, research, and leadership roles.',
    ],
  },
]

export const publications = [
  {
    authors: 'Zahid, A., Fan, J., Wang, F., Dy, A., Swaminathan, S., & Liu, F.',
    title: 'Toward Aligning Human and Robot Actions via Multi-Modal Demonstration Learning.',
    venue: 'ICRA 2025 Workshop on Human-Centered Robot Learning',
    year: '2025',
    url: 'https://arxiv.org/abs/2504.11493',
  },
  {
    authors:
      'Sadeghi, Z., Dy, A., Shi, X., Welbeck, K., Cao, J., Chen, W., Zhu, Q., Coble, J., & Guo, P.',
    title:
      'Smart Sheet Smith: From Engineering Drawing to Bending Sequence via Reference-Free, Self-Verifying Multi-Agent Process Planning.',
    venue: 'SSRN Preprint',
    year: '2026',
    url: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7118666',
  },
]

export const presentations = [
  {
    title: 'Multi-Objective Reinforcement Learning for NLRP3 Inhibitor Discovery in Alzheimer\'s Disease',
    event: 'EURēCA 2026, University of Tennessee, Knoxville',
    detail: 'Achievement Award (29 awardees from ~800 presenters).',
  },
  {
    title: 'Multi-Objective Reinforcement Learning for NLRP3 Inhibitor Discovery in Alzheimer\'s Disease',
    event: 'Rocky Top Chemistry Undergraduate Research Symposium 2026',
    detail: 'Poster Presentation Award (selected 4 of 22 presenters).',
  },
  {
    title: 'TAMALE: Toolkit for Accelerated Morphological Analysis of Lipid Ensembles',
    event: 'ORNL Summer Student Poster Event 2026, Oak Ridge National Laboratory',
  },
  {
    title: 'Multi-Objective Reinforcement Learning for de novo Molecular Discovery',
    event: 'Computational Biology and Science Club 2026, University of Tennessee, Knoxville',
  },
]

export const involvement = [
  {
    name: 'Society of Asian Scientists and Engineers',
    role: 'Events Director & Outreach Director',
    date: 'Jan. 2024 – Pres.',
    bullets: [
      'Designed and organized 15 events for the academic year with collegiate and professional partners.',
    ],
  },
  {
    name: 'Tau Beta Pi (Engineering Honors Society)',
    role: 'Initiation Chair',
    date: 'Mar. 2024 – Pres.',
    bullets: [
      'Invitation-only society recognizing the top 12.5% of juniors and 20% of seniors.',
    ],
  },
  {
    name: 'Lambda Phi Epsilon International Fraternity Inc.',
    role: 'Minor Board Officer',
    date: 'Sept. 2025 – Pres.',
    bullets: [
      'Web Chair: developed and maintain the chapter website.',
      'Academic Chair: organized academic excellence and leadership events.',
      'Multicultural Council Rep: represented the chapter at Multicultural Greek Council meetings.',
    ],
  },
  {
    name: 'Computational Biology and Sciences Club',
    role: 'Active Member',
    date: 'Sept. 2025 – Pres.',
    bullets: [],
  },
]

export const honors = [
  {
    title: 'Achievement Award, EURēCA 2026',
    detail: 'Selected among 29 recipients from ~800 undergraduate presenters.',
  },
  {
    title: 'Poster Presentation Award, Rocky Top Undergraduate Chemistry Research Symposium 2026',
    detail: 'Selected among 4 of 22 presenters.',
  },
  {
    title: 'Tau Beta Pi Engineering Honor Society',
    detail: 'Inducted 2025.',
  },
  {
    title: 'Phi Kappa Phi',
    detail: 'Top 7.5% of juniors.',
  },
  {
    title: "Summa Cum Laude Dean's List",
    detail: "Fall '23 – Spring '26.",
  },
  {
    title: "Chancellor's University Honors; Cook Grand Challenge Engineering Honors",
    detail: '2023 – 2027.',
  },
]

export const courses = [
  { code: 'COSC 102', name: 'Introduction to Computer Science II', category: 'Computer Science' },
  { code: 'COSC 230', name: 'Computer Organization and Architecture', category: 'Computer Science' },
  { code: 'COSC 202', name: 'Data Structures and Algorithms I', category: 'Computer Science' },
  { code: 'COSC 307', name: 'Honors Data Structures and Algorithms II', category: 'Computer Science' },
  { code: 'COSC 317', name: 'Honors Discrete Structures', category: 'Computer Science' },
  { code: 'COSC 312', name: 'Algorithm Analysis/Automata', category: 'Computer Science' },
  { code: 'COSC 325', name: 'Introduction to Machine Learning', category: 'Computer Science' },
  { code: 'COSC 340', name: 'Software Engineering', category: 'Computer Science' },
  { code: 'COSC 360', name: 'Systems Programming', category: 'Computer Science' },
  { code: 'COSC 361', name: 'Operating Systems', category: 'Computer Science' },
  { code: 'ECE 414', name: 'Introduction to Reinforcement Learning', category: 'Computer Science' },
  { code: 'COSC 366', name: 'Cybersecurity', category: 'Computer Science' },
  { code: 'COSC 395', name: 'Junior Seminar', category: 'Computer Science', active: true },
  { code: 'COSC 401', name: 'Senior Design Theory', category: 'Computer Science', active: true },
  { code: 'COSC 420', name: 'Biologically-Inspired Computing', category: 'Computer Science' },
  { code: 'COSC 423', name: 'Intro to Artificial Intelligence', category: 'Computer Science', active: true },
  { code: 'COSC 424', name: 'Deep Learning', category: 'Computer Science' },
  { code: 'COSC 429', name: 'Adv LLMs: Reason, Agents & Int', category: 'Computer Science' },
  { code: 'EF 157', name: 'Honors Engineering Fundamentals I', category: 'Mathematics' },
  { code: 'EF 158', name: 'Honors Engineering Fundamentals II', category: 'Mathematics' },
  { code: 'MATH 148', name: 'Honors Calculus II', category: 'Mathematics' },
  { code: 'MATH 251', name: 'Linear Algebra', category: 'Mathematics' },
  { code: 'ECE 313', name: 'Probability and Random Variables', category: 'Mathematics' },
  { code: 'MATH 231', name: 'Differential Equations', category: 'Mathematics' },
  { code: 'CHEM 260', name: 'Foundations of Organic Chemistry', category: 'Chemistry' },
  { code: 'CHEM 370', name: 'Physical Chemistry', category: 'Chemistry' },
  { code: 'CHEM 472', name: 'Chemoinformatics/Digital Drug', category: 'Chemistry', active: true },
  { code: 'ECE 491', name: 'Robotics', category: 'Robotics' },
]

export const gpa = '3.98'
