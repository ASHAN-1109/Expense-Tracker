
// Get HTML Elements
const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const typeInput = document.getElementById("type");
const transactionList = document.getElementById("transactionlist");
const searchInput = document.getElementById("searchinput");

const totalBalance = document.getElementById("totalBalance");
const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");

// Load transactions from LocalStorage
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// Edit transaction ID
let editId = null;

// Save transactions
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Format amount
function formatAmount(amount) {
    return "Rs. " + Number(amount).toFixed(2);
}

// Calculate totals
function updateSummary() {
    let income = 0;
    let expense = 0;

    transactions.forEach(function(transaction) {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }
    });

    totalIncome.textContent = formatAmount(income);
    totalExpense.textContent = formatAmount(expense);
    totalBalance.textContent = formatAmount(income - expense);
}

// Display transactions
function displayTransactions(data = transactions) {

    transactionList.innerHTML = "";

    if (data.length === 0) {
        transactionList.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted">
                    No transactions found
                </td>
            </tr>
        `;
        return;
    }

    data.forEach(function(transaction) {

        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = transaction.description;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = transaction.category;

        const typeCell = document.createElement("td");
        const typeBadge = document.createElement("span");
        typeBadge.className = transaction.type === "income"
            ? "income-badge"
            : "expense-badge";
        typeBadge.textContent = transaction.type;
        typeCell.appendChild(typeBadge);

        const amountCell = document.createElement("td");
        amountCell.textContent =
            (transaction.type === "income" ? "+ " : "- ") +
            formatAmount(transaction.amount);

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", function() {
            editTransaction(transaction.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(descriptionCell);
        row.appendChild(categoryCell);
        row.appendChild(typeCell);
        row.appendChild(amountCell);
        row.appendChild(actionCell);

        transactionList.appendChild(row);
    });
}

// Add or Update Transaction
transactionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const category = categoryInput.value;
    const type = typeInput.value;

    if (!description || !category || !type ||
        !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid transaction details.");
        return;
    }

    if (editId !== null) {

        const transaction = transactions.find(function(item) {
            return item.id === editId;
        });

        if (transaction) {
            transaction.description = description;
            transaction.amount = amount;
            transaction.category = category;
            transaction.type = type;
        }

        editId = null;

        transactionForm.querySelector("button[type='submit']")
            .textContent = "Add Transaction";

    } else {

        const newTransaction = {
            id: Date.now(),
            description: description,
            amount: amount,
            category: category,
            type: type
        };

        transactions.push(newTransaction);
    }

    saveTransactions();
    updateSummary();
    displayTransactions();

    transactionForm.reset();
});

// Delete Transaction
function deleteTransaction(id) {

    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;
    });

    if (editId === id) {
        editId = null;
        transactionForm.reset();
        transactionForm.querySelector("button[type='submit']")
            .textContent = "Add Transaction";
    }

    saveTransactions();
    updateSummary();
    displayTransactions();
}

// Edit Transaction
function editTransaction(id) {

    const transaction = transactions.find(function(item) {
        return item.id === id;
    });

    if (!transaction) return;

    descriptionInput.value = transaction.description;
    amountInput.value = transaction.amount;
    categoryInput.value = transaction.category;
    typeInput.value = transaction.type;

    editId = id;

    transactionForm.querySelector("button[type='submit']")
        .textContent = "Update Transaction";

    transactionForm.scrollIntoView({
        behavior: "smooth"
    });
}

// Search Transactions
searchInput.addEventListener("input", function() {

    const searchValue = searchInput.value.toLowerCase();

    const filteredTransactions = transactions.filter(function(transaction) {

        return (
            transaction.description.toLowerCase().includes(searchValue) ||
            transaction.category.toLowerCase().includes(searchValue) ||
            transaction.type.toLowerCase().includes(searchValue)
        );

    });

    displayTransactions(filteredTransactions);
});

transactions = [
    {
        id: 1,
        description: "Salary",
        amount: 50000,
        category: "Others",
        type: "income"
    },
    {
        id: 2,
        description: "Food",
        amount: 2000,
        category: "Food",
        type: "expense"
    }
];


// Initial Display
updateSummary();
displayTransactions();
