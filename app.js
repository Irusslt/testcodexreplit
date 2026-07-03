const menuButton = document.querySelector("[data-menu-button]");
const nav = document.querySelector(".nav");
const budget = document.querySelector("[data-budget]");
const budgetOutput = document.querySelector("[data-budget-output]");
const planNote = document.querySelector("[data-plan-note]");
const chatWidget = document.querySelector("[data-chat-widget]");
const chatToggle = document.querySelector("[data-chat-toggle]");
const chatClose = document.querySelector("[data-chat-close]");
const openChatButtons = document.querySelectorAll("[data-open-chat]");
const chatForm = document.querySelector("[data-chat-form]");
const chatMessages = document.querySelector("[data-chat-messages]");
const leadForm = document.querySelector("[data-lead-form]");
const formStatus = document.querySelector("[data-form-status]");

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function formatMoney(value) {
  return money.format(value);
}

function updatePlanner() {
  const value = Number(budget.value);
  const parts = {
    paid: value * 0.5,
    content: value * 0.25,
    analytics: value * 0.15,
    testing: value * 0.1,
  };

  budgetOutput.textContent = formatMoney(value);
  document.querySelector("[data-paid]").textContent = formatMoney(parts.paid);
  document.querySelector("[data-content]").textContent = formatMoney(parts.content);
  document.querySelector("[data-analytics]").textContent = formatMoney(parts.analytics);
  document.querySelector("[data-testing]").textContent = formatMoney(parts.testing);

  if (value < 20000) {
    planNote.textContent = "Рекомендация: сфокусироваться на одном сегменте и быстро проверить 3-4 гипотезы.";
  } else if (value < 70000) {
    planNote.textContent = "Рекомендация: старт на 6 недель с двумя волнами креативов.";
  } else {
    planNote.textContent = "Рекомендация: параллельные кампании по воронке, PR-поддержка и расширенная аналитика.";
  }
}

function setChatOpen(isOpen) {
  chatWidget.hidden = !isOpen;
  if (isOpen) {
    chatWidget.querySelector("input").focus();
  }
}

function addMessage(text, type) {
  const message = document.createElement("p");
  message.className = `message ${type}`;
  message.textContent = text;
  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function buildReply(text) {
  const value = text.toLowerCase();
  if (value.includes("цена") || value.includes("бюджет")) {
    return "Ориентир зависит от рынка и каналов. Напишите диапазон бюджета, и мы предложим медиамикс с приоритетами.";
  }
  if (value.includes("аналит") || value.includes("отчет")) {
    return "Можем собрать дашборд по лидам, CAC, ROMI и качеству трафика. Какие источники данных уже есть?";
  }
  if (value.includes("pr") || value.includes("контент")) {
    return "Для PR и контента начнем с карты тем, экспертов и площадок. В какой нише работает бренд?";
  }
  return "Понял. Чтобы предложить следующий шаг, уточните рынок, сроки и главный KPI кампании.";
}

menuButton.addEventListener("click", () => {
  nav.classList.toggle("is-open");
});

budget.addEventListener("input", updatePlanner);
updatePlanner();

document.querySelectorAll("[data-case-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.caseFilter;
    document.querySelectorAll("[data-case-filter]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    document.querySelectorAll("[data-case]").forEach((card) => {
      card.classList.toggle("is-hidden", filter !== "all" && card.dataset.case !== filter);
    });
  });
});

chatToggle.addEventListener("click", () => setChatOpen(chatWidget.hidden));
chatClose.addEventListener("click", () => setChatOpen(false));
openChatButtons.forEach((button) => button.addEventListener("click", () => setChatOpen(true)));

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = chatForm.elements.message;
  const text = input.value.trim();
  if (!text) return;

  addMessage(text, "user");
  input.value = "";
  window.setTimeout(() => addMessage(buildReply(text), "agent"), 450);
});

leadForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(leadForm));
  const leads = JSON.parse(localStorage.getItem("oml-leads") || "[]");
  leads.push({ ...data, createdAt: new Date().toISOString() });
  localStorage.setItem("oml-leads", JSON.stringify(leads));
  formStatus.textContent = "Заявка сохранена. Команда OML свяжется с вами.";
  leadForm.reset();
});
