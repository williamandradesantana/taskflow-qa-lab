const DEMO_EMAIL = "qa@taskflow.dev";
const DEMO_PASSWORD = "Playwright123!";
const STORAGE_KEY = "taskflow_tasks";
const SESSION_KEY = "taskflow_session";
const PAGE_SIZE = 5;
const seedTasks = [
  {
    id: "t1",
    title: "Planejar cenários de login",
    description: "Cobrir autenticação válida e inválida.",
    priority: "high",
    status: "progress",
  },
  {
    id: "t2",
    title: "Validar formulário de cadastro",
    description: "Verificar campos obrigatórios e formatos.",
    priority: "medium",
    status: "pending",
  },
  {
    id: "t3",
    title: "Documentar casos de teste",
    description: "Organizar pré-condições e resultados esperados.",
    priority: "low",
    status: "done",
  },
  {
    id: "t4",
    title: "Testar filtros de tarefas",
    description: "Combinar status, prioridade e pesquisa.",
    priority: "medium",
    status: "pending",
  },
  {
    id: "t5",
    title: "Verificar exclusão de tarefas",
    description: "Validar confirmação e cancelamento.",
    priority: "high",
    status: "pending",
  },
  {
    id: "t6",
    title: "Revisar acessibilidade",
    description: "Conferir labels, nomes acessíveis e teclado.",
    priority: "low",
    status: "progress",
  },
  {
    id: "t7",
    title: "Preparar pipeline de testes",
    description: "Executar testes automatizados no CI.",
    priority: "medium",
    status: "done",
  },
];
const $ = (id) => document.getElementById(id);
let tasks = loadTasks(),
  currentPage = 1,
  deletingId = null,
  toastTimer;

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : structuredClone(seedTasks);
  } catch {
    return structuredClone(seedTasks);
  }
}
function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
function statusLabel(s) {
  return (
    { pending: "Pendente", progress: "Em andamento", done: "Concluída" }[s] || s
  );
}
function priorityLabel(p) {
  return { high: "Alta", medium: "Média", low: "Baixa" }[p] || p;
}
function notify(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
function showDashboard() {
  $("login-view").hidden = true;
  $("dashboard-view").hidden = false;
  $("welcome-user").textContent = "Olá, QA!";
  renderTasks();
}
function showLogin() {
  $("dashboard-view").hidden = true;
  $("login-view").hidden = false;
}
function login(e) {
  e.preventDefault();
  const email = $("email").value.trim(),
    password = $("password").value;
  const error = $("login-error");
  error.hidden = true;
  if (!email || !password) {
    error.textContent = "Informe e-mail e senha.";
    error.hidden = false;
    return;
  }
  if (email !== DEMO_EMAIL || password !== DEMO_PASSWORD) {
    error.textContent = "E-mail ou senha inválidos.";
    error.hidden = false;
    return;
  }
  sessionStorage.setItem(SESSION_KEY, "authenticated");
  showDashboard();
}
function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  showLogin();
  $("password").value = "";
}
function getFilteredTasks() {
  const term = $("search-input").value.trim().toLowerCase(),
    status = $("status-filter").value,
    priority = $("priority-filter").value;
  return tasks.filter(
    (t) =>
      (!term ||
        t.title.toLowerCase().includes(term) ||
        t.description.toLowerCase().includes(term)) &&
      (status === "all" || t.status === status) &&
      (priority === "all" || t.priority === priority),
  );
}
function renderTasks() {
  const total = tasks.length;
  $("stat-total").textContent = total;
  $("stat-pending").textContent = tasks.filter(
    (t) => t.status === "pending",
  ).length;
  $("stat-progress").textContent = tasks.filter(
    (t) => t.status === "progress",
  ).length;
  $("stat-done").textContent = tasks.filter((t) => t.status === "done").length;
  const filtered = getFilteredTasks(),
    pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  currentPage = Math.min(currentPage, pages);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  $("task-list").replaceChildren();
  visible.forEach((t) => {
    const article = document.createElement("article");
    article.className = "task-row";
    article.dataset.taskId = t.id;
    const info = document.createElement("div");
    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = t.title;
    const desc = document.createElement("div");
    desc.className = "task-description";
    desc.textContent = t.description || "Sem descrição";
    const meta = document.createElement("div");
    meta.className = "task-meta";
    const status = document.createElement("span");
    status.className = "pill";
    status.textContent = statusLabel(t.status);
    const priority = document.createElement("span");
    priority.className = `pill ${t.priority}`;
    priority.textContent = `Prioridade ${priorityLabel(t.priority).toLowerCase()}`;
    meta.append(status, priority);
    info.append(title, desc, meta);
    const actions = document.createElement("div");
    actions.className = "task-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Editar";
    edit.setAttribute("aria-label", `Editar ${t.title}`);
    edit.addEventListener("click", () => openTaskDialog(t));
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "Excluir";
    del.setAttribute("aria-label", `Excluir ${t.title}`);
    del.addEventListener("click", () => askDelete(t.id));
    actions.append(edit, del);
    article.append(info, actions);
    $("task-list").append(article);
  });
  $("empty-state").hidden = filtered.length !== 0;
  $("results-count").textContent =
    `${filtered.length} ${filtered.length === 1 ? "tarefa" : "tarefas"}`;
  $("page-indicator").textContent = `Página ${currentPage} de ${pages}`;
  $("previous-page").disabled = currentPage === 1;
  $("next-page").disabled = currentPage === pages;
}
function loadWithSimulation() {
  const loading = $("loading-state"),
    error = $("error-state");
  $("task-list").hidden = true;
  $("empty-state").hidden = true;
  error.hidden = true;
  loading.hidden = false;
  const delay = $("simulate-delay").checked ? 2000 : 250;
  setTimeout(() => {
    loading.hidden = true;
    $("task-list").hidden = false;
    if ($("simulate-failure").checked) {
      error.hidden = false;
      $("task-list").hidden = true;
      return;
    }
    renderTasks();
  }, delay);
}
function openTaskDialog(task = null) {
  $("task-form").reset();
  $("task-id").value = task?.id || "";
  $("dialog-title").textContent = task ? "Editar tarefa" : "Nova tarefa";
  $("task-title").value = task?.title || "";
  $("task-description").value = task?.description || "";
  $("task-priority").value = task?.priority || "medium";
  $("task-status").value = task?.status || "pending";
  $("title-error").hidden = true;
  $("duplicate-error").hidden = true;
  $("task-dialog").showModal();
  $("task-title").focus();
}
function closeTaskDialog() {
  $("task-dialog").close();
}
function saveTask(e) {
  e.preventDefault();
  const id = $("task-id").value,
    title = $("task-title").value.trim(),
    description = $("task-description").value.trim();
  $("title-error").hidden = true;
  $("duplicate-error").hidden = true;
  if (title.length < 3) {
    $("title-error").textContent =
      "O título deve possuir pelo menos 3 caracteres.";
    $("title-error").hidden = false;
    return;
  }
  const duplicate = tasks.some(
    (t) => t.title.toLowerCase() === title.toLowerCase() && t.id !== id,
  );
  if (duplicate) {
    $("duplicate-error").hidden = false;
    return;
  }
  const data = {
    title,
    description,
    priority: $("task-priority").value,
    status: $("task-status").value,
  };
  if (id) {
    tasks = tasks.map((t) => (t.id === id ? { ...t, ...data } : t));
    notify("Tarefa atualizada com sucesso.");
  } else {
    tasks.unshift({ id: `t${Date.now()}`, ...data });
    notify("Tarefa criada com sucesso.");
  }
  persist();
  closeTaskDialog();
  currentPage = 1;
  renderTasks();
}
function askDelete(id) {
  deletingId = id;
  $("confirm-dialog").showModal();
}
function deleteTask() {
  if (!deletingId || !tasks.some((t) => t.id === deletingId)) {
    $("confirm-dialog").close();
    notify("Tarefa não encontrada.");
    return;
  }
  tasks = tasks.filter((t) => t.id !== deletingId);
  persist();
  deletingId = null;
  $("confirm-dialog").close();
  renderTasks();
  notify("Tarefa excluída.");
}
function resetData() {
  tasks = structuredClone(seedTasks);
  persist();
  $("simulate-failure").checked = false;
  $("simulate-delay").checked = false;
  $("search-input").value = "";
  $("status-filter").value = "all";
  $("priority-filter").value = "all";
  currentPage = 1;
  loadWithSimulation();
  notify("Dados de demonstração restaurados.");
}

$("login-form").addEventListener("submit", login);
$("logout-button").addEventListener("click", logout);
$("new-task-button").addEventListener("click", () => openTaskDialog());
$("close-dialog").addEventListener("click", closeTaskDialog);
$("cancel-dialog").addEventListener("click", closeTaskDialog);
$("task-form").addEventListener("submit", saveTask);
$("keep-task").addEventListener("click", () => $("confirm-dialog").close());
$("confirm-delete").addEventListener("click", deleteTask);
$("retry-button").addEventListener("click", loadWithSimulation);
$("reset-data").addEventListener("click", resetData);
$("simulate-failure").addEventListener("change", loadWithSimulation);
$("simulate-delay").addEventListener("change", loadWithSimulation);
$("search-input").addEventListener("input", () => {
  currentPage = 1;
  renderTasks();
});
$("status-filter").addEventListener("change", () => {
  currentPage = 1;
  renderTasks();
});
$("priority-filter").addEventListener("change", () => {
  currentPage = 1;
  renderTasks();
});
$("previous-page").addEventListener("click", () => {
  currentPage = Math.max(1, currentPage - 1);
  renderTasks();
});
$("next-page").addEventListener("click", () => {
  currentPage++;
  renderTasks();
});
if (sessionStorage.getItem(SESSION_KEY) === "authenticated") showDashboard();
else showLogin();
