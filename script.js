class Transaction {
    constructor(amount, date, category, desc) {
        this.id = Date.now();
        this.amount = amount;
        this.date = date;
        this.category = category;
        this.desc = desc;
    }
}

let transactions = JSON.parse(localStorage.getItem("data")) || [];

// ADD
function addTransaction() {
    let amount = document.getElementById("amount").value;
    let date = document.getElementById("date").value;
    let category = document.getElementById("category").value;
    let desc = document.getElementById("desc").value;

    if (amount <= 0 || !date || !category) {
        alert("Please fill all fields correctly!");
        return;
    }

    let today = new Date().toISOString().split("T")[0];
    if (date > today) {
        alert("Future date not allowed!");
        return;
    }

    let t = new Transaction(amount, date, category, desc);
    transactions.push(t);

    saveData();
    display();
    clearForm();
}

// DISPLAY
function display() {
    let list = document.getElementById("list");
    list.innerHTML = "";

    let income = 0;
    let expense = 0;

    transactions.forEach(t => {
        list.innerHTML += `
        <tr>
            <td>${t.date}</td>
            <td>${t.category}</td>
            <td>${t.desc || "-"}</td>
            <td>₹${t.amount}</td>
            <td>
                <button onclick="deleteT(${t.id})" class="delete">Delete</button>
            </td>
        </tr>
        `;

        if (t.category === "Income") income += Number(t.amount);
        else expense += Number(t.amount);
    });

    document.getElementById("income").innerText = income;
    document.getElementById("expense").innerText = expense;
    document.getElementById("balance").innerText = income - expense;
}

// DELETE
function deleteT(id) {
    if (confirm("Are you sure?")) {
        transactions = transactions.filter(t => t.id !== id);
        saveData();
        display();
    }
}

// SAVE
function saveData() {
    localStorage.setItem("data", JSON.stringify(transactions));
}

// CLEAR FORM
function clearForm() {
    document.getElementById("amount").value = "";
    document.getElementById("date").value = "";
    document.getElementById("category").value = "";
    document.getElementById("desc").value = "";
}

// ⭐ IMPROVED CSV FUNCTION
function downloadCSV() {
    if (transactions.length === 0) {
        alert("No data to download!");
        return;
    }

    // helper to escape CSV values
    function formatCSV(value) {
        if (value == null) return "";
        value = value.toString().replace(/"/g, '""'); // escape quotes
        return `"${value}"`; // wrap in quotes
    }

    let csv = "Date,Category,Description,Amount\n";

    transactions.forEach(t => {
        csv += [
            formatCSV(t.date),
            formatCSV(t.category),
            formatCSV(t.desc),
            formatCSV(t.amount)
        ].join(",") + "\n";
    });

    // Add BOM for Excel support
    let blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });

    let link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `money_manager_${new Date().toISOString().slice(0,10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// LOAD
display();