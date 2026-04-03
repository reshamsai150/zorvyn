const state = {
  activeUserId: "usr_admin_demo",
  me: null,
  previewUser: null,
  records: [],
  pagination: null,
  summary: null,
  users: [],
  filters: {},
  editingRecordId: null,
};

const elements = {
  accessNote: document.querySelector("#access-note"),
  activeRoleBadge: document.querySelector("#active-role-badge"),
  activeUserEmail: document.querySelector("#active-user-email"),
  activeUserName: document.querySelector("#active-user-name"),
  activeUserStatus: document.querySelector("#active-user-status"),
  categoryList: document.querySelector("#category-list"),
  clearFilters: document.querySelector("#clear-filters"),
  filterForm: document.querySelector("#filter-form"),
  kpis: {
    totalIncome: document.querySelector("#total-income"),
    totalExpenses: document.querySelector("#total-expenses"),
    netBalance: document.querySelector("#net-balance"),
    recordCount: document.querySelector("#record-count"),
  },
  recordForm: document.querySelector("#record-form"),
  recordFormAccess: document.querySelector("#record-form-access"),
  recordsTableWrap: document.querySelector("#records-table-wrap"),
  refreshRecords: document.querySelector("#refresh-records"),
  toast: document.querySelector("#toast"),
  trendChart: document.querySelector("#trend-chart"),
  userForm: document.querySelector("#user-form"),
  userFormAccess: document.querySelector("#user-form-access"),
  userSelect: document.querySelector("#user-select"),
  usersList: document.querySelector("#users-list"),
};

function currency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value || 0);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function roleLabel(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function isAdminSession() {
  return state.me && state.me.role === "admin" && state.me.status === "active";
}

function canReadSummaries() {
  return state.me && ["admin", "analyst"].includes(state.me.role) && state.me.status === "active";
}

function canReadRecords() {
  return state.me && state.me.status === "active";
}

async function apiFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.set("x-user-id", state.activeUserId);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = payload?.error?.message || "Request failed.";
    const detailText = Array.isArray(payload?.error?.details)
      ? ` ${payload.error.details.join(" ")}`
      : "";
    const error = new Error(`${message}${detailText}`);
    error.status = response.status;
    throw error;
  }

  return payload;
}

function showToast(message, isError = false) {
  elements.toast.textContent = message;
  elements.toast.classList.remove("hidden");
  elements.toast.style.background = isError
    ? "rgba(143, 40, 24, 0.95)"
    : "rgba(31, 30, 26, 0.92)";

  clearTimeout(showToast.timeoutId);
  showToast.timeoutId = setTimeout(() => {
    elements.toast.classList.add("hidden");
  }, 3200);
}

function setFormDisabled(form, disabled) {
  Array.from(form.elements).forEach((element) => {
    if (["BUTTON", "INPUT", "SELECT", "TEXTAREA"].includes(element.tagName)) {
      element.disabled = disabled;
    }
  });
}

function getUserDirectory() {
  return state.users.length
    ? state.users
    : [
        {
          id: "usr_admin_demo",
          name: "Ava Admin",
          email: "admin@example.com",
          role: "admin",
          status: "active",
        },
        {
          id: "usr_analyst_demo",
          name: "Noah Analyst",
          email: "analyst@example.com",
          role: "analyst",
          status: "active",
        },
        {
          id: "usr_viewer_demo",
          name: "Vera Viewer",
          email: "viewer@example.com",
          role: "viewer",
          status: "active",
        },
        {
          id: "usr_inactive_demo",
          name: "Ian Inactive",
          email: "inactive@example.com",
          role: "viewer",
          status: "inactive",
        },
      ];
}

function mountUserSelect() {
  const options = getUserDirectory()
    .map(
      (user) =>
        `<option value="${user.id}">${user.name} - ${roleLabel(user.role)} - ${roleLabel(user.status)}</option>`,
    )
    .join("");

  elements.userSelect.innerHTML = options;
  elements.userSelect.value = state.activeUserId;
}

function renderUserIdentity() {
  const me = state.me || state.previewUser;

  if (!me) {
    return;
  }

  elements.activeUserName.textContent = me.name;
  elements.activeUserEmail.textContent = me.email;
  elements.activeUserStatus.textContent = roleLabel(me.status);
  elements.activeRoleBadge.textContent = roleLabel(me.role);
  elements.activeRoleBadge.className = `role-badge ${me.role}`;

  const accessMap = {
    admin:
      "Full control: create, update, and delete records, manage users, and inspect all analytics.",
    analyst:
      "Insight access: review records and summaries, but financial mutations and user management stay locked.",
    viewer:
      "Read-only access: records are visible, while analytics and admin actions remain protected.",
  };

  elements.accessNote.textContent =
    me.status === "inactive"
      ? "This persona is inactive. The UI stays visible for demonstration, but backend requests are intentionally blocked until reactivated."
      : accessMap[me.role];

  elements.recordFormAccess.textContent = isAdminSession()
    ? state.editingRecordId
      ? "Editing selected record"
      : "Admin enabled"
    : "Admin access needed";
  elements.userFormAccess.textContent = isAdminSession()
    ? "Admin enabled"
    : "Admin access needed";

  setFormDisabled(elements.recordForm, !isAdminSession());
  setFormDisabled(elements.userForm, !isAdminSession());
}

function renderSummary() {
  if (!state.summary) {
    elements.kpis.totalIncome.textContent = "Locked";
    elements.kpis.totalExpenses.textContent = "Locked";
    elements.kpis.netBalance.textContent = "Locked";
    elements.kpis.recordCount.textContent = canReadRecords()
      ? String(state.records.length)
      : "-";
    elements.trendChart.innerHTML =
      '<div class="locked-state">Summary analytics are available only to active analyst and admin sessions.</div>';
    elements.categoryList.innerHTML =
      '<div class="locked-state">Switch to an analyst or admin persona to unlock category insights.</div>';
    return;
  }

  elements.kpis.totalIncome.textContent = currency(state.summary.totals.totalIncome);
  elements.kpis.totalExpenses.textContent = currency(state.summary.totals.totalExpenses);
  elements.kpis.netBalance.textContent = currency(state.summary.totals.netBalance);
  elements.kpis.recordCount.textContent = String(state.summary.totals.recordCount);

  const maxTrend = Math.max(
    ...state.summary.monthlyTrends.map((entry) => Math.max(entry.income, entry.expense)),
    1,
  );

  elements.trendChart.innerHTML = state.summary.monthlyTrends.length
    ? state.summary.monthlyTrends
        .map(
          (entry) => `
            <div class="trend-item">
              <div class="trend-label">
                <strong>${entry.month}</strong>
                <span class="muted">${currency(entry.net)} net</span>
              </div>
              <div class="bar-track"><div class="bar-fill" style="width:${(entry.income / maxTrend) * 100}%"></div></div>
              <div class="bar-track"><div class="bar-fill expense" style="width:${(entry.expense / maxTrend) * 100}%"></div></div>
              <div class="trend-label muted">
                <span>Income ${currency(entry.income)}</span>
                <span>Expense ${currency(entry.expense)}</span>
              </div>
            </div>
          `,
        )
        .join("")
    : '<div class="empty-state">No trend data available yet.</div>';

  elements.categoryList.innerHTML = state.summary.categoryTotals.length
    ? state.summary.categoryTotals
        .map(
          (entry) => `
            <div class="category-item">
              <div class="category-head">
                <strong>${entry.category}</strong>
                <span class="muted">${currency(entry.net)} net</span>
              </div>
              <div class="trend-label muted">
                <span>Income ${currency(entry.income)}</span>
                <span>Expense ${currency(entry.expense)}</span>
              </div>
            </div>
          `,
        )
        .join("")
    : '<div class="empty-state">No category data available yet.</div>';
}

function renderRecords() {
  if (!canReadRecords()) {
    elements.recordsTableWrap.innerHTML =
      '<div class="locked-state">Inactive users cannot load records from the backend.</div>';
    return;
  }

  if (!state.records.length) {
    elements.recordsTableWrap.innerHTML =
      '<div class="empty-state">No records match the selected filters.</div>';
    return;
  }

  const adminColumn = isAdminSession()
    ? "<th>Actions</th>"
    : "";

  const rows = state.records
    .map((record) => {
      const actions = isAdminSession()
        ? `<td>
            <div class="inline-actions">
              <button class="ghost-button table-action" data-action="edit-record" data-id="${record.id}">Edit</button>
              <button class="ghost-button table-action danger" data-action="delete-record" data-id="${record.id}">Delete</button>
            </div>
          </td>`
        : "";

      return `
        <tr>
          <td>${formatDate(record.date)}</td>
          <td><span class="type-pill ${record.type}">${roleLabel(record.type)}</span></td>
          <td>${record.category}</td>
          <td>${currency(record.amount)}</td>
          <td class="muted">${record.notes || "No notes"}</td>
          ${actions}
        </tr>
      `;
    })
    .join("");

  const pagination = state.pagination
    ? `<div class="pagination-note">Showing ${state.records.length} of ${state.pagination.total} records.</div>`
    : "";

  elements.recordsTableWrap.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Type</th>
          <th>Category</th>
          <th>Amount</th>
          <th>Notes</th>
          ${adminColumn}
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    ${pagination}
  `;
}

function renderUsers() {
  mountUserSelect();

  if (!isAdminSession()) {
    elements.usersList.innerHTML =
      '<div class="locked-state">User management is intentionally restricted to active admin sessions.</div>';
    return;
  }

  elements.usersList.innerHTML = state.users
    .map(
      (user) => `
        <div class="user-item">
          <div class="user-head">
            <strong>${user.name}</strong>
            <span class="status-pill ${user.status}">${roleLabel(user.status)}</span>
          </div>
          <div class="trend-label muted">
            <span>${user.email}</span>
            <span>${roleLabel(user.role)}</span>
          </div>
          <div class="inline-actions">
            <button class="ghost-button table-action" data-action="toggle-user" data-id="${user.id}" data-status="${user.status}">
              ${user.status === "active" ? "Deactivate" : "Activate"}
            </button>
          </div>
        </div>
      `,
    )
    .join("");
}

async function loadMe() {
  try {
    const response = await apiFetch("/me");
    state.me = response.data;
    state.previewUser = response.data;
  } catch (error) {
    const fallback = getUserDirectory().find((user) => user.id === state.activeUserId);

    if (error.status === 403 && fallback) {
      state.me = fallback;
      state.previewUser = fallback;
      return;
    }

    throw error;
  }
}

async function loadRecords() {
  if (!canReadRecords()) {
    state.records = [];
    state.pagination = null;
    renderRecords();
    return;
  }

  const params = new URLSearchParams();
  Object.entries(state.filters).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  const query = params.toString();
  const response = await apiFetch(query ? `/records?${query}` : "/records");
  state.records = response.data;
  state.pagination = response.pagination;
  renderRecords();
}

async function loadSummary() {
  if (!canReadSummaries()) {
    state.summary = null;
    renderSummary();
    return;
  }

  const response = await apiFetch("/dashboard/summary");
  state.summary = response.data;
  renderSummary();
}

async function loadUsers() {
  if (!isAdminSession()) {
    renderUsers();
    return;
  }

  const response = await apiFetch("/users");
  state.users = response.data;
  renderUsers();
}

function resetRecordForm() {
  state.editingRecordId = null;
  elements.recordForm.reset();
  const submitButton = elements.recordForm.querySelector('button[type="submit"]');
  submitButton.textContent = "Create Record";
  renderUserIdentity();
}

function populateRecordForm(record) {
  elements.recordForm.amount.value = record.amount;
  elements.recordForm.type.value = record.type;
  elements.recordForm.category.value = record.category;
  elements.recordForm.date.value = record.date.slice(0, 10);
  elements.recordForm.notes.value = record.notes || "";
  state.editingRecordId = record.id;
  const submitButton = elements.recordForm.querySelector('button[type="submit"]');
  submitButton.textContent = "Update Record";
  renderUserIdentity();
}

async function refreshDashboard() {
  try {
    await loadMe();
    renderUserIdentity();
    await Promise.all([loadRecords(), loadSummary(), loadUsers()]);
  } catch (error) {
    showToast(error.message, true);
  }
}

async function handleRecordSubmit(event) {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(event.currentTarget).entries());

  try {
    if (state.editingRecordId) {
      await apiFetch(`/records/${state.editingRecordId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      showToast("Record updated successfully.");
    } else {
      await apiFetch("/records", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      showToast("Record created successfully.");
    }

    resetRecordForm();
    await Promise.all([loadRecords(), loadSummary()]);
  } catch (error) {
    showToast(error.message, true);
  }
}

async function handleUserSubmit(event) {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(event.currentTarget).entries());

  try {
    await apiFetch("/users", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    event.currentTarget.reset();
    await loadUsers();
    showToast("User created successfully.");
  } catch (error) {
    showToast(error.message, true);
  }
}

async function handleActionClick(event) {
  const trigger = event.target.closest("[data-action]");

  if (!trigger) {
    return;
  }

  const action = trigger.dataset.action;
  const targetId = trigger.dataset.id;

  try {
    if (action === "edit-record") {
      const record = state.records.find((entry) => entry.id === targetId);
      if (record) {
        populateRecordForm(record);
        window.scrollTo({ top: elements.recordForm.offsetTop - 80, behavior: "smooth" });
      }
      return;
    }

    if (action === "delete-record") {
      await apiFetch(`/records/${targetId}`, { method: "DELETE" });
      if (state.editingRecordId === targetId) {
        resetRecordForm();
      }
      await Promise.all([loadRecords(), loadSummary()]);
      showToast("Record deleted successfully.");
      return;
    }

    if (action === "toggle-user") {
      const nextStatus = trigger.dataset.status === "active" ? "inactive" : "active";
      await apiFetch(`/users/${targetId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadUsers();
      showToast(`User ${nextStatus}.`);
    }
  } catch (error) {
    showToast(error.message, true);
  }
}

function bindEvents() {
  elements.userSelect.addEventListener("change", async (event) => {
    state.activeUserId = event.target.value;
    resetRecordForm();
    await refreshDashboard();
  });

  elements.filterForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    state.filters = Object.fromEntries(formData.entries());
    await loadRecords().catch((error) => showToast(error.message, true));
  });

  elements.clearFilters.addEventListener("click", async () => {
    elements.filterForm.reset();
    state.filters = {};
    await loadRecords().catch((error) => showToast(error.message, true));
    showToast("Filters cleared.");
  });

  elements.refreshRecords.addEventListener("click", async () => {
    resetRecordForm();
    await refreshDashboard();
    showToast("Dashboard refreshed.");
  });

  elements.recordForm.addEventListener("submit", handleRecordSubmit);
  elements.userForm.addEventListener("submit", handleUserSubmit);
  elements.recordsTableWrap.addEventListener("click", handleActionClick);
  elements.usersList.addEventListener("click", handleActionClick);
}

async function bootstrap() {
  mountUserSelect();
  bindEvents();
  await refreshDashboard();
}

bootstrap();
