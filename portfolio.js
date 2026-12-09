const projects = [
  {
    id: "promptforge",
    title: "PromptForge India",
    group: "ai",
    category: "Prompt engineering",
    status: "Web project",
    summary: "A prompt-engineering hub for exploring, structuring, and improving prompts for generative AI.",
    notes: [
      "The platform gives people a place to work through how they frame instructions for an AI system.",
      "Team The Thinkers presented PromptForge AI in the SIN School of AI GenAI Curriculum & UI Design Championship in 2026."
    ],
    url: "https://promptforgeindia.netlify.app/",
    linkText: "Open site",
    art: `<div class="art-ring ring-a"></div><div class="art-ring ring-b"></div>
      <div class="prompt-window"><div class="window-top"><i></i><i></i><i></i><span>PromptForge</span></div>
      <div class="prompt-field"><span>✦</span><div><strong>Refine your prompt</strong><div class="art-line"></div><div class="art-line short"></div></div></div>
      <div class="prompt-key">↵</div></div><span class="art-spark">✦</span>`
  },
  {
    id: "tutor",
    title: "Student Tutor Match",
    group: "web",
    category: "Education technology",
    status: "Web project",
    summary: "A website for connecting students with tutors who fit their learning needs.",
    notes: [
      "The project brings learners and tutors together around academic support.",
      "The linked website is the public entry point for exploring the project."
    ],
    url: "https://studenttutorematch.netlify.app/",
    linkText: "Open site",
    art: `<div class="tutor-path"></div>
      <div class="person-card student"><div class="person-icon"><i></i></div><strong>Students</strong><span class="art-line"></span><span class="art-line short"></span></div>
      <div class="person-card tutor"><div class="person-icon"><i></i></div><strong>Tutors</strong><span class="art-line"></span><span class="art-line short"></span></div>
      <span class="match-icon">↔</span>`
  },
  {
    id: "stock",
    title: "Stock Market Hero",
    group: "web",
    category: "Data application",
    status: "Streamlit app",
    summary: "An interactive stock-market data project built with Python and Streamlit.",
    notes: [
      "The project explores how an interactive dashboard can present financial-market information.",
      "Streamlit may ask you to sign in to view the shared app."
    ],
    url: "https://stockmarkethero.streamlit.app/",
    linkText: "Open app",
    art: `<div class="stock-window"><div class="stock-header"><span class="stock-icon"><i class="arrow arrow-ne"></i></span><strong>Market overview</strong></div>
      <div class="stock-chart"><i style="--high:26%"></i><i style="--high:37%"></i><i style="--high:31%"></i><i style="--high:55%"></i><i style="--high:46%"></i><i style="--high:67%"></i><i style="--high:59%"></i><i style="--high:77%"></i><i style="--high:90%"></i><i style="--high:82%"></i></div></div>`
  },
  {
    id: "vidyapath",
    title: "Vidyapath",
    group: "web",
    category: "Education technology",
    status: "Preview",
    summary: "A web project exploring a digital learning space for students.",
    notes: [
      "Vidyapath is a learning-platform concept centered on helping learners learn, grow, and shine.",
      "The shared preview may require access through Lovable."
    ],
    url: "https://preview--vidyapath-learn-grow-shine.lovable.app/",
    linkText: "Open preview",
    art: `<div class="learning-tile learning-back"></div><div class="learning-tile learning-front"><span>✳</span><strong>Vidyapath</strong><div class="art-line"></div><div class="art-line short"></div></div><div class="learning-sun"></div>`
  },
  {
    id: "focusify",
    title: "Focusify",
    group: "concept",
    category: "Student productivity",
    status: "Android prototype",
    summary: "A student productivity prototype built around timed study sessions and managing distractions.",
    notes: [
      "The prototype explores a 45-minute study timer and daily study tracking.",
      "The product plan includes distraction controls, app-blocking, and exam-preparation guidance."
    ],
    art: `<div class="focus-rings"></div><div class="focus-phone"><i></i><span>Focus session</span><strong>45:00</strong><div>▶</div></div>`
  },
  {
    id: "bol",
    title: "Bol Ke Batao",
    group: "ai",
    category: "Voice AI",
    status: "Concept",
    summary: "A voice documentation concept that turns Hindi, Hinglish, and Marwari speech into structured clinical history drafts.",
    notes: [
      "The proposed workflow links draft sections to the source recording for clinician review and approval.",
      "The design includes recording consent, the ability to withdraw it, and restricted access to patient records."
    ],
    art: `<div class="voice-panel"><div class="voice-waves"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="voice-languages"><span>Hindi</span><span>Hinglish</span><span>Marwari</span></div></div>`
  },
  {
    id: "nova",
    title: "NOVA",
    group: "concept",
    category: "Speculative design",
    status: "Design concept",
    summary: "A design study for a deep-space city that could operate independently of Earth.",
    notes: [
      "The concept explores how a rotating habitat might organize energy, transport, manufacturing, and life support.",
      "The product requirements outline closed-loop food, water, air, and waste systems alongside AI-managed infrastructure."
    ],
    art: `<div class="nova-atmosphere"></div><div class="nova-celestial"></div><div class="nova-ring"></div><div class="nova-ring nova-ring-two"></div><span class="nova-label">NOVA</span>`
  }
];

const grid = document.querySelector("#project-grid");
const template = document.querySelector("#project-template");
const dialog = document.querySelector(".project-dialog");
const filters = Array.from(document.querySelectorAll(".filters button"));
const resultCount = document.querySelector("#result-count");

function setProjectLink(link, project) {
  link.hidden = !project.url;
  if (!project.url) {
    link.removeAttribute("href");
    return;
  }

  link.href = project.url;
  link.textContent = project.linkText;
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.className = "arrow arrow-ne";
  link.append(arrow);
  link.setAttribute("aria-label", `${project.linkText} for ${project.title} (opens in a new tab)`);
}

function openProject(project) {
  dialog.querySelector("#dialog-title").textContent = project.title;
  dialog.querySelector(".dialog-meta").textContent = `${project.category} · ${project.status}`;
  dialog.querySelector(".dialog-summary").textContent = project.summary;
  const notes = project.notes.map((note) => {
    const item = document.createElement("li");
    item.textContent = note;
    return item;
  });
  dialog.querySelector(".dialog-notes ul").replaceChildren(...notes);
  setProjectLink(dialog.querySelector(".dialog-link"), project);
  dialog.showModal();
}

const projectCards = projects.map((project) => {
  const card = template.content.firstElementChild.cloneNode(true);
  card.dataset.group = project.group;
  const art = card.querySelector(".project-art");
  art.classList.add(`art-${project.id}`);
  art.innerHTML = project.art;
  card.querySelector(".project-category").textContent = project.category;
  card.querySelector(".project-status").textContent = project.status;
  card.querySelector("h3").textContent = project.title;
  card.querySelector(".project-summary").textContent = project.summary;
  const details = card.querySelector(".details-button");
  details.setAttribute("aria-label", `Project details for ${project.title}`);
  details.addEventListener("click", () => openProject(project));
  setProjectLink(card.querySelector(".project-link"), project);
  return card;
});

grid.append(...projectCards);

for (const filter of filters) {
  filter.addEventListener("click", () => {
    for (const button of filters) {
      button.setAttribute("aria-pressed", String(button === filter));
    }
    let visibleProjects = 0;
    for (const card of projectCards) {
      const show = filter.dataset.filter === "all" || card.dataset.group === filter.dataset.filter;
      card.hidden = !show;
      visibleProjects += Number(show);
    }
    resultCount.textContent = `Showing ${visibleProjects} projects.`;
  });
}

dialog.querySelector(".close-dialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");

function setMenu(expanded) {
  menuToggle.setAttribute("aria-expanded", String(expanded));
}

menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") === "false"));
siteNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuToggle.focus();
  }
});
