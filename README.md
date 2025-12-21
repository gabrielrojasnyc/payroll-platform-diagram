# 💸 Payroll Platform Diagram & Architecture

Welcome to the **Payroll Platform Visualization Suite**! This interactive dashboard brings complex payroll systems to life, mapping everything from high-level architecture to granular pay calculations and AI-driven reasoning.

[![Deployed on GitHub Pages](https://img.shields.io/badge/Live_Demo-GitHub_Pages-181717?style=for-the-badge&logo=github)](https://gabrielrojasnyc.github.io/payroll-platform-diagram/)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)

---

## 🚀 Key Features

This platform isn't just a static document—it's a living exploration tool:

*   **🏗️ Dynamic Architecture**: Explore EKS, Bedrock AgentCore, and more. Click nodes to see their neighborhood, toggle edge labels, and **expand to fullscreen** for a deep dive with pan & zoom.
*   **🛣️ Process Mapping**: Visualize the lifecycle of a payroll run. Filter by DATA, CONTROL, or AGENT lanes to see exactly who does what and when.
*   **🧮 Pay Calculation Engine**: Interactive breakdown of how a paycheck is actually calculated, from gross pay to net, including tax tiers and deductions.
*   **🤖 Agent Catalog**: Meet the AI agents power the system—from the *Tax Optimizer* to the *Compliance Guardian*.
*   **🔗 Unified Ontology**: A clear, connected view of all system entities and how they relate.

---

## 🛠️ Tech Stack

Built with modern, high-performance tools:
- **Next.js 15** (App Router) for the framework.
- **Tailwind CSS** for beautiful, responsive styling.
- **Lucide React** for crisp, consistent iconography.
- **Framer Motion** (where applicable) for smooth interactions.
- **SVG & Canvas** for high-fidelity custom diagrams.

---

## 💻 Development

### Getting Started

1.  **Clone & Install**:
    ```bash
    git clone https://github.com/gabrielrojasnyc/payroll-platform-diagram.git
    cd payroll-platform-diagram
    npm install
    ```

2.  **Run the Engine**:
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) and start exploring!

### Build for Production

To generate a clean, static export:
```bash
npm run build
```
The output will be ready in the `/out` directory.

---

## 🌐 Deployment & CI/CD

We believe in **continuous visualization**:
1.  **Static Export**: The project is optimized for static hosting.
2.  **GitHub Actions**: Every push to `main` triggers a fresh build and deploy.
3.  **Live Site**: Check it out at [gabrielrojasnyc.github.io/payroll-platform-diagram](https://gabrielrojasnyc.github.io/payroll-platform-diagram/).

---

*Built with ❤️ for clarity in payroll systems.*