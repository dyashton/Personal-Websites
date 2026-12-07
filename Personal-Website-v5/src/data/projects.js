import weatherApp from '../assets/projects/weatherApp.gif'
import poly from '../assets/projects/Poly.gif'
import insta from '../assets/projects/Insta.gif'
import hash from '../assets/projects/Hash.gif'
import cubes from '../assets/projects/3D-Cubes.gif'
import mtc from '../assets/projects/MultiThreadChat.gif'
import notex from '../assets/projects/Notex.gif'
import gcar from '../assets/projects/GCar.png'
import fakeMake from '../assets/projects/FakeMake.gif'
import shell from '../assets/projects/Shell.gif'
import kdTree from '../assets/projects/KDTree.gif'
import bridgeGa from '../assets/projects/BridgeGA.gif'

export const categories = [
  'All',
  'Software Development',
  'Machine Learning',
  'Computational Chemistry',
  'Low Level Programming',
]

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

// Edit this list to change the Projects page. `tags` drive the category tabs; `image` is an
// imported asset (put files in src/assets/projects/); `github` is a URL or a list of URLs.
const raw = [
  {
    name: 'TAMALE',
    description:
      'Toolkit for Accelerated Morphological Analysis of Lipid Ensembles, developed at Oak Ridge National Laboratory for membrane trajectory analysis. Computes bilayer thickness, lipid order parameters (SCD), area per lipid, lipid tilt and interdigitation, with order-of-magnitude speedups over Membplugin: a typical analysis drops from about three minutes to about five seconds.',
    tags: ['Computational Chemistry', 'Software Development'],
    skills: ['VMD', 'Molecular Dynamics', 'Membrane Analysis', 'Lipid Bilayers'],
  },
  {
    name: 'Multi-agent Framework for SOAP Note Generation',
    description:
      'End-to-end multi-stage clinical NLP pipeline in Python 3.13 that transforms doctor–patient transcripts into structured SOAP notes. Hybrid local/cloud LLM routing: local Ollama (Mistral, Llama 3.2) for generation/scoring and Google Gemini (ADK) for claim verification and prompt-rewrite retries. Closed-loop multi-agent feedback with UMLS/clinical term validation, Pydantic-enforced claim decomposition, and a Gemini-powered prompt optimizer. PrimeKG via GLiNER NER for knowledge-augmented verification. Evaluation: entity recall, token F1, ROUGE-L, LLM-as-a-judge, and transcript evidence checks across 200+ items; CSV/chart exports and a static HTML results viewer.',
    tags: ['Machine Learning', 'Software Development'],
    skills: [
      'Python',
      'Ollama',
      'Gemini',
      'ADK',
      'Pydantic',
      'UMLS',
      'GLiNER',
      'PrimeKG',
      'Multi-agent Systems',
      'NLP',
    ],
  },
  {
    name: 'Graph Attention Network for Molecular Property Prediction',
    description:
      'Designed and evaluated GATs on QM9 for HOMO–LUMO gap prediction (validation MSE 0.05) and on HIV for activity prediction (ROC-AUC 0.82). Engineered a custom 36-dimensional molecular feature set for graph node initialization. Compared GAT performance against CNN and molecular-fingerprint baselines.',
    tags: ['Machine Learning', 'Computational Chemistry'],
    skills: [
      'Python',
      'PyTorch',
      'Graph Attention Networks',
      'QM9',
      'HIV Dataset',
      'Molecular Features',
      'Deep Learning',
    ],
  },
  {
    name: 'Genetic Algorithm for Structural Bridge Design',
    description:
      'Evolutionary genetic algorithm that automatically generates and optimizes bridge designs, balancing structural efficiency against material and construction costs. Customized an open-source physics simulator for structural constraints, load testing, and custom evaluation metrics. Tournament selection, crossover, mutation, and elitism to prevent premature convergence.',
    tags: ['Machine Learning', 'Software Development'],
    skills: [
      'Python',
      'Genetic Algorithms',
      'Physics Simulation',
      'Optimization',
      'Structural Design',
    ],
    image: bridgeGa,
  },
  {
    name: 'CO₂ Affinity Molecule Generation',
    description:
      'Packaged a reproducible REINFORCE fine-tune of a GuacaMol-NC prior for CO₂-binding objectives combining physchem terms, Tanimoto diversity, and Polar Focal Concavity (PFC). Evolved earlier PPO/DFT-complex experiments into training/inference CLIs, checkpoints, and scored libraries for replication.',
    tags: ['Computational Chemistry', 'Machine Learning'],
    skills: [
      'Python',
      'REINFORCE',
      'GuacaMol',
      'RDKit',
      'Reinforcement Learning',
      'DFT',
    ],
    github: 'https://github.com/dyashton/CO2_Binding_Public',
  },
  {
    name: 'MolSpec — Spec-Driven Molecular RL',
    description:
      'Design Spec + multi-agent LLM loop (Literature → Penalty Coder → REINFORCE → Critic) that turns a natural-language objective into coded rewards and iterates until convergence. Integrated literature search, motif/penalty plugins, and a run-inspection UI around a SMILES GPT prior.',
    tags: ['Computational Chemistry', 'Machine Learning', 'Software Development'],
    skills: [
      'Python',
      'REINFORCE',
      'Multi-agent Systems',
      'SMILES',
      'LLM',
      'Reinforcement Learning',
    ],
    github: 'https://github.com/dyashton/MolSpec',
  },
  {
    name: 'PropMolFlow CO₂ Adaptation',
    description:
      'Adapted PropMolFlow (geometry-complete flow matching) to a custom CO₂-heuristic + MW-conditioned GuacaMol corpus and trained from scratch. Built post-generation xTB / DFT interaction-energy scoring and shortlist tooling for stronger CO₂ interaction energies.',
    tags: ['Computational Chemistry', 'Machine Learning'],
    skills: [
      'Python',
      'Flow Matching',
      'PropMolFlow',
      'xTB',
      'DFT',
      'GuacaMol',
    ],
    github: 'https://github.com/dyashton/PropMolFlow_CO2',
  },
  {
    name: 'Uroflow Curve Digitization & Environment Classification',
    description:
      'Recovered calibrated uroflowmetry flow–time curves Q(t) from 77 phone screenshots of a commercial uroflow app (72 successful digitizations) via chart localization, theme-aware curve tracing, and peak-preserving volume calibration. Showed recording environment significantly shifts device-reported metrics; classified five environments at ~70% stratified 5-fold CV accuracy (Random Forest) from summary metrics and curve-shape features.',
    tags: ['Machine Learning', 'Software Development'],
    skills: [
      'Python',
      'Computer Vision',
      'Random Forest',
      'Signal Digitization',
      'Scikit-Learn',
    ],
  },
  {
    name: 'LitReview → Quarto RevealJS',
    description:
      'uv-managed CLI that converts Obsidian literature-review notes into Quarto RevealJS decks via Gemini (folder mode: one dense slide per paper; topic mode: wiki-link traversal).',
    tags: ['Software Development'],
    skills: ['Python', 'uv', 'Gemini', 'Quarto', 'Obsidian'],
  },
  {
    name: 'MCP Zotero Server',
    description:
      'Prototyped a FastMCP tool server and client for agent/tool calling, with local Ollama integration aimed at literature/Zotero workflows.',
    tags: ['Software Development'],
    skills: ['Python', 'FastMCP', 'MCP', 'Ollama', 'Zotero'],
  },
  {
    name: 'Chapter Websites (ΛΦΕ & ΤΒΠ)',
    description:
      'Developed and maintain chapter sites on React + Vite + Tailwind + Cloudflare Pages (Functions + D1), with token-gated admin CSV editors for live content updates.',
    tags: ['Software Development'],
    skills: ['React', 'Vite', 'Tailwind', 'Cloudflare Pages', 'D1'],
    github: [
      'https://github.com/dyashton/LPHIE_UTK_Website',
      'https://github.com/dyashton/lfe-website',
    ],
  },
  {
    name: 'RLFlockingSim (SFML + LibTorch)',
    description:
      'SFML/C++ boids flocking simulator (cohesion, alignment, separation) extended with a LibTorch policy network for learned bird control with spatial queries (quadtree).',
    tags: ['Machine Learning', 'Low Level Programming'],
    skills: ['C++', 'SFML', 'LibTorch', 'Reinforcement Learning', 'Quadtree'],
  },
  {
    name: 'StockMarketPredictor',
    description:
      'XGBoost stock-price regressor for early tabular ML experimentation.',
    tags: ['Machine Learning'],
    skills: ['Python', 'XGBoost', 'Pandas', 'Scikit-Learn'],
  },
  {
    name: '3D Rotating ASCII Cube',
    description:
      'A mini project exploring a 3D rotating cube rendered with ASCII characters, projected onto a 2D plane. The cube can be selected and translated in the x and y plane.',
    tags: ['Low Level Programming'],
    skills: ['C++', 'ASCII Art', 'Screen Buffering', '2D-3D Projections', 'Linear Algebra'],
    image: cubes,
  },

  {
    name: 'Notex',
    description:
      'Full-stack desktop note-taking app. Architected data structure and frontend/backend integration with React, Electron, Flask, and PostgreSQL so notes stay in sync.',
    tags: ['Software Development'],
    skills: ['React', 'PostgreSQL', 'Electron', 'Flask', 'Python', 'JavaScript'],
    image: notex,
    github: 'https://github.com/dyashton/Notex',
  },
  {
    name: 'Credit Card Fraud Detection',
    description:
      'Ensemble voting classifier (logistic regression, random forest, gradient boosting) with 97% accuracy on the Kaggle credit card fraud dataset. Owned preprocessing and the random forest model.',
    tags: ['Machine Learning'],
    skills: ['Python', 'Scikit-Learn', 'Pandas', 'NumPy', 'Matplotlib'],
  },
  {
    name: 'Malloc Implementation',
    description:
      'Custom malloc, free, and coalesce free-list functions in C using sbrk, exploring memory management under the hood.',
    tags: ['Low Level Programming'],
    skills: ['C', 'Memory Management', 'System Calls', 'Data Structures'],
  },
  {
    name: 'Gesture Control Car',
    description:
      'Remote-controlled car driven by sign language. Integrated React, Flask Socket.IO, Arduino Uno, and a TensorFlow model for real-time streaming across frontend, backend, and hardware.',
    tags: ['Machine Learning', 'Software Development'],
    skills: ['Python', 'OpenCV', 'TensorFlow', 'React', 'Flask'],
    image: gcar,
  },
  {
    name: 'Multithreaded Chat Server',
    description:
      'Socket-based chat server supporting multiple clients and group chats with multithreading, mutexes, and data synchronization.',
    tags: ['Low Level Programming'],
    skills: ['C', 'Multithreading', 'Networking', 'Sockets', 'Mutexes'],
    image: mtc,
  },
  {
    name: 'Fake Make',
    description:
      'Implementation of make that reads *.fm files, resolves dependencies, and builds targets with topological sorting.',
    tags: ['Low Level Programming'],
    skills: ['C', 'Makefile', 'Shell Scripting', 'Data Structures', 'Topological Sorting'],
    image: fakeMake,
  },
  {
    name: 'Polynomial Regression',
    description:
      'Interactive polynomial regression: place points on a canvas and watch parameters update continuously to fit the curve.',
    tags: ['Machine Learning'],
    skills: ['TensorFlow.js', 'p5.js', 'JavaScript'],
    image: poly,
  },
  {
    name: 'Weather App',
    description:
      'MERN weather app with OpenWeatherMap, Rainviewer map layer, and Spotify recommendations based on conditions.',
    tags: ['Software Development'],
    skills: ['React', 'Express.js', 'MongoDB', 'Spotify API', 'JavaScript'],
    image: weatherApp,
    github: 'https://github.com/dyashton/Weather-App',
  },
  {
    name: 'Instigram',
    description:
      'Instagram frontend copy built with HTML, CSS, and JavaScript to practice implementing software from a given design.',
    tags: ['Software Development'],
    skills: ['JavaScript', 'HTML', 'CSS'],
    image: insta,
  },
  {
    name: 'Website Portfolio',
    description: 'Personal website portfolio.',
    tags: ['Software Development'],
    skills: ['React', 'Tailwind', 'JavaScript'],
    github: 'https://github.com/dyashton/Personal-Websites',
  },
  {
    name: 'Hashing Algorithm',
    description:
      'Hash table with Last7 and XOR hash functions and linear probing / double hashing collision strategies.',
    tags: ['Low Level Programming'],
    skills: ['C', 'Hashing', 'Data Structures', 'Algorithms'],
    image: hash,
  },
  {
    name: 'Shell Implementation',
    description: 'Custom shell that executes commands with forking, pipes, and system calls.',
    tags: ['Low Level Programming'],
    skills: ['C', 'Shell Scripting', 'System Calls', 'Forking', 'Pipes'],
    image: shell,
  },
  {
    name: 'KD Tree',
    description:
      '2D KD tree on a canvas: click to add points, hover to highlight children. Built with C++ and SFML.',
    tags: ['Machine Learning', 'Low Level Programming'],
    skills: ['C++', 'SFML', 'Data Structures', 'Algorithms'],
    image: kdTree,
  },
  {
    name: 'LLM-based Molecule Generator',
    description:
      'REINFORCE fine-tuning pipeline on a TransPharmer SMILES prior for NLRP3-related molecular discovery. Physchem hard gates, batch diversity, and mid-band shortlisting keep hits chemically usable while improving predicted affinity; benchmarked against GDC-2394 with RDKit. Custom XGBoost binding-affinity predictor trained on MD simulation outputs as a high-fidelity reward signal.',
    tags: ['Computational Chemistry', 'Machine Learning', 'Software Development'],
    skills: [
      'Python',
      'TransPharmer',
      'REINFORCE',
      'XGBoost',
      'RDKit',
      'Reinforcement Learning',
      'PyTorch',
    ],
    github: [
      'https://github.com/dyashton/Final_Molecule_Gen',
      'https://github.com/dyashton/Molecule_Generation_Workflow',
    ],
  },
]

export const projects = raw.map((p) => ({
  ...p,
  slug: slugify(p.name),
}))
