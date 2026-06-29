// Variables
let cashFlowChart;
let transactions = [];
let currentFilter = "all";
let currency = "$";

// Cards
const balance = document.querySelector("#balance");
const income = document.querySelector("#income");
const expense = document.querySelector("#expense");
const transactionsCount = document.querySelector("#transactions");
const addTransactionBtn = document.querySelector("#addTransaction");

// Table
const tableBody = document.querySelector("#transactionTable");

// Chart
const chartCanvas = document.querySelector("#flowchart");

// Form
const transactionForm = document.querySelector("#transactionForm");
const typeInput = document.querySelector("#type");
const descriptionInput = document.querySelector("#description");
const amountInput = document.querySelector("#amount");
const dateInput = document.querySelector("#date");
const categoryInput = document.querySelector("#category");

// Reset
const resetBtn = document.querySelector("#reset");
resetBtn.addEventListener("click", resetData);

function resetData() {
    const confirmReset = confirm(
        "Are you sure you want to delete all data?"
    );
    if (!confirmReset) {
        return;
    }
    transactions = [];
    localStorage.clear();
    currency = "$";
    currencySelected.value = "$";

    displayNameInput.value = "";

    document.body.classList.remove("dark");
    darkModeToggle.checked = false;

    saveTransaction();

    refreshDashboard();
    alert("All data has been reset.");
}

// Currency
const currencySelected = document.querySelector("#currencySelect");

// Darkmode
const darkModeToggle = document.querySelector("#darkmode");

darkModeToggle.addEventListener("change", toggleDarkMode);
function toggleDarkMode() {

    if (darkModeToggle.checked) {
        document.body.classList.add("dark");
    } else {
        document.body.classList.remove("dark");
    }
    localStorage.setItem("darkMode", darkModeToggle.checked);
}

function loadDarkMode() {

    const savedMode = localStorage.getItem("darkMode");
    if (savedMode === "true") {
        document.body.classList.add("dark");
        darkModeToggle.checked = true;
    }
}

// Dashboard - Settings
const dashboardPage = document.querySelector("#dashboard")
const settingsPage = document.querySelector("#settings")
const dashboardLink = document.querySelector("#db-link")
const settingsLink = document.querySelector("#set-link")

dashboardLink.addEventListener("click", function (e) {
    e.preventDefault();
    showPage("dashboard");
});

settingsLink.addEventListener("click", function (e) {
    e.preventDefault();
    showPage("settings");
});

// Name
const displayNameInput = document.querySelector("#displayname");

displayNameInput.addEventListener("change", saveDisplayName);
function saveDisplayName() {
    localStorage.setItem("displayName", displayNameInput.value);
}

function loadDisplayName() {
    const savedName = localStorage.getItem("displayName");
    if (savedName) {
        displayNameInput.value = savedName;
    }
}

const modal = document.querySelector("#transactionModal");
const closeBtn = document.querySelector("#close");

addTransactionBtn.addEventListener("click", function () {
    modal.style.display = "flex";
});

closeBtn.addEventListener("click", function () {
    modal.style.display = "none";
});

window.addEventListener("click", function (e) {
    if (e.target === modal) {
        modal.style.display = "none";
    }
});

// Load
function loadTransaction() {
    const savedTransaction = localStorage.getItem("transactions");
    if (savedTransaction) {
        transactions = JSON.parse(savedTransaction);
    }
}

// Save
function saveTransaction() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Add

transactionForm.addEventListener("submit", addTransaction);

function addTransaction(e) {
    e.preventDefault();

    const type = typeInput.value;
    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const date = dateInput.value;
    const category = categoryInput.value;



    if (
        !type || !description || !amount || !date || !category
    ) {
        alert("Please fill all fields");
        return;
    }


    const transaction = {
        id: Date.now(),
        type,
        description,
        amount,
        date,
        category
    };

    transactions.push(transaction);

    saveTransaction();

    transactionForm.reset();

    modal.style.display = "none";

    refreshDashboard();
}

// Render
function renderData() {
    tableBody.innerHTML = "";

    let filteredTransactions = transactions;

    if (currentFilter === "income") {
        filteredTransactions = transactions.filter(function (transaction) {
            return transaction.type === "income";
        })
    } else if (currentFilter === "expense") {
        filteredTransactions = transactions.filter(function (transaction) {
            return transaction.type === "expense";
        });
    }

    if (filteredTransactions.length === 0) {
        tableBody.innerHTML = `<tr>
            <td colspan="5">No Transactions found</td>
        </tr>`;
        return;
    }

    filteredTransactions.forEach(function (transaction) {
        const row = document.createElement("tr");
        row.innerHTML = `<td>${transaction.date}</td>
        <td>${transaction.description}</td>
        <td>${transaction.category}</td>
        <td style = "color:${transaction.type === "income" ? "green" : "red"}">
        ${transaction.type === "income" ? "+" : "-"}${currency}${transaction.amount}</td>
        <td><button onclick = "deleteTransaction(${transaction.id})">Delete</button></td>`;

        tableBody.appendChild(row);
    });
}

// Delete
function deleteTransaction(id) {
    transactions = transactions.filter(function (transaction) {
        return transaction.id !== id;
    });

    saveTransaction();
    refreshDashboard();
}

// Filter
function setFilter(filter) {
    currentFilter = filter;
    refreshDashboard();
}

// Refresh
function refreshDashboard() {
    updateData();
    renderChart();
    renderData();
}




// calculate
function calculateData() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function (transaction) {
        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpense += transaction.amount;
        }
    });

    const balance = totalIncome - totalExpense;
    return {
        totalIncome,
        totalExpense,
        balance,
        totalTransactions: transactions.length
    };
}

// Update
function updateData() {
    const totals = calculateData();
    balance.textContent = `${currency}${totals.balance}`;
    income.textContent = `${currency}${totals.totalIncome}`;
    expense.textContent = `${currency}${totals.totalExpense}`;
    transactionsCount.textContent = totals.totalTransactions;
}

// Chart
function renderChart() {

    // old chart
    if (cashFlowChart) {
        cashFlowChart.destroy();
    }

    // Labels
    const labels = transactions.map(function (transaction) {
        return transaction.date;
    });

    // Income Data
    const incomeData = transactions.map(function (transaction) {
        if (transaction.type === "income") {
            return transaction.amount;
        }
        return 0;
    });

    // Expense Data
    const expenseData = transactions.map(function (transaction) {
        if (transaction.type === "expense") {
            return transaction.amount;
        }
        return 0;
    });

    cashFlowChart = new Chart(chartCanvas, {
        type: "bar",
        data: {
            labels: labels,

            datasets: [
                {
                    label: "Income",
                    data: incomeData,
                    backgroundColor: "green"
                },
                {
                    label: "Expense",
                    data: expenseData,
                    backgroundColor: "red"
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}



// ChangeCurrency
currencySelected.addEventListener("change", ChangeCurrency);
function ChangeCurrency() {
    currency = currencySelected.value;

    localStorage.setItem("currency", currency);

    refreshDashboard();
}

// Loadcurrency
function loadCurrency() {
    const savedCurrency = localStorage.getItem("currency");

    if (savedCurrency) {
        currency = savedCurrency;

        currencySelected.value = savedCurrency;
    }
}

// Dashboard-Settings
function showPage(page) {
    dashboardPage.style.display = "none";
    settingsPage.style.display = "none";

    if (page === "dashboard") {
        dashboardPage.style.display = "block";
    } else {
        settingsPage.style.display = "block";
    }
}

loadTransaction();
loadCurrency();
loadDisplayName();
loadDarkMode();
refreshDashboard();
showPage("dashboard");