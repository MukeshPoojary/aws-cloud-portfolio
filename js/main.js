const API_BASE_URL = 'https://your-api-id.execute-api.us-east-1.amazonaws.com/prod';
const terminalCommands = [
  'aws s3 sync ./site s3://mukesh-portfolio-site --acl public-read',
  'aws cloudfront create-invalidation --distribution-id E1EXAMPLE --paths /index.html',
  'aws dynamodb update-item --table-name PortfolioData --key {"pk":{"S":"VISITOR"}} --update-expression "SET visits = visits + :inc" --expression-attribute-values '{":inc":{"N":"1"}}',
  'aws lambda invoke --function-name contactHandler response.json',
];

const state = {
  terminalIndex: 0,
  terminalChar: 0,
  terminalDialogue: '',
};

const dom = {
  terminalCommand: document.getElementById('terminalCommand'),
  terminalOutput: document.getElementById('terminalOutput'),
  visitorCount: document.getElementById('visitorCount'),
  apiVisitorCount: document.getElementById('apiVisitorCount'),
  contactForm: document.getElementById('contactForm'),
  contactStatus: document.getElementById('contactStatus'),
  tabButtons: Array.from(document.querySelectorAll('.tab-btn')),
  tabPanels: Array.from(document.querySelectorAll('.tab-panel')),
  filterButtons: Array.from(document.querySelectorAll('.filter-btn')),
  projectCards: Array.from(document.querySelectorAll('.project-card')),
};

function typeTerminal() {
  const currentCommand = terminalCommands[state.terminalIndex];

  if (state.terminalChar <= currentCommand.length) {
    state.terminalDialogue = currentCommand.slice(0, state.terminalChar);
    dom.terminalCommand.textContent = state.terminalDialogue;
    state.terminalChar += 1;
    setTimeout(typeTerminal, 70);
    return;
  }

  const finalLine = document.createElement('p');
  finalLine.textContent = `$ ${currentCommand}`;
  dom.terminalOutput.appendChild(finalLine);
  dom.terminalOutput.scrollTop = dom.terminalOutput.scrollHeight;

  state.terminalIndex = (state.terminalIndex + 1) % terminalCommands.length;
  state.terminalChar = 0;
  setTimeout(typeTerminal, 1200);
}

function switchTab(targetId) {
  dom.tabButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.target === targetId);
  });
  dom.tabPanels.forEach((panel) => {
    panel.classList.toggle('active', panel.id === targetId);
  });
}

function applyProjectFilter(filter) {
  dom.filterButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.filter === filter);
  });

  dom.projectCards.forEach((card) => {
    const categories = card.dataset.category.split(' ');
    const visible = filter === 'all' || categories.includes(filter);
    card.style.display = visible ? 'grid' : 'none';
  });
}

async function fetchVisitorCount() {
  try {
    const response = await fetch(`${API_BASE_URL}/visitor-count`);
    if (!response.ok) throw new Error('Fetch failed');
    const data = await response.json();
    dom.visitorCount.textContent = data.count || 0;
    dom.apiVisitorCount.textContent = data.count || 0;
  } catch (error) {
    dom.visitorCount.textContent = 'N/A';
    dom.apiVisitorCount.textContent = 'N/A';
  }
}

async function submitContact(event) {
  event.preventDefault();
  const formData = new FormData(dom.contactForm);
  const payload = {
    name: formData.get('name') || '',
    email: formData.get('email') || '',
    message: formData.get('message') || '',
  };

  try {
    const response = await fetch(`${API_BASE_URL}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error('Failed to submit');
    dom.contactStatus.textContent = 'Message submitted successfully. Thank you!';
    dom.contactForm.reset();
  } catch (error) {
    dom.contactStatus.textContent = 'Unable to submit message. Please try again later.';
  }
}

function init() {
  typeTerminal();
  fetchVisitorCount();
  dom.tabButtons.forEach((button) => {
    button.addEventListener('click', () => switchTab(button.dataset.target));
  });
  dom.filterButtons.forEach((button) => {
    button.addEventListener('click', () => applyProjectFilter(button.dataset.filter));
  });
  dom.contactForm.addEventListener('submit', submitContact);
  applyProjectFilter('all');
}

window.addEventListener('DOMContentLoaded', init);
