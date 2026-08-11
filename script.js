const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwqqryE-Bd2CU8m6lvZqDSaWHd7zKl5AdEdzcBcnbQYKe46ciCAfft9tHrEP4N76NXl/exec";

function fetchData() {
    document.getElementById('total-income').innerText = "Loading...";
    document.getElementById('total-expense').innerText = "Loading...";
    document.getElementById('total-balance').innerText = "Loading...";
    document.getElementById('history-body').innerHTML = '<tr><td colspan="4" style="text-align:center;">Loading...</td></tr>';

    fetch(GOOGLE_SCRIPT_URL)
        .then(response => response.json())
        .then(data => {
            document.getElementById('total-income').innerText = `₹${data.totalIncome}`;
            document.getElementById('total-expense').innerText = `₹${data.totalExpense}`;
            document.getElementById('total-balance').innerText = `₹${data.balance}`;
            updateHistoryTable(data.history);
        })
        .catch(error => {
            console.error("Error fetching data:", error);
            alert("ഡാറ്റ ലോഡ് ചെയ്യുന്നതിൽ പ്രശ്നം സംഭവിച്ചു.");
        });
}

function updateHistoryTable(historyData) {
    const tbody = document.getElementById('history-body');
    tbody.innerHTML = ''; 

    if (historyData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">വിവരങ്ങൾ ലഭ്യമല്ല</td></tr>';
        return;
    }

    historyData.forEach(item => {
        const tr = document.createElement('tr');
        const typeText = item.type === 'income' ? 'വരവ്' : 'ചിലവ്';
        const typeClass = item.type === 'income' ? 'type-income' : 'type-expense';

        tr.innerHTML = `
            <td>${item.date}</td>
            <td>${item.desc}</td>
            <td class="${typeClass}">${typeText}</td>
            <td>₹${item.amount}</td>
        `;
        tbody.appendChild(tr);
    });
}

function addTransaction(type) {
    const descInput = document.getElementById(`${type}-desc`);
    const amountInput = document.getElementById(`${type}-amount`);

    if (descInput.value.trim() === '' || amountInput.value === '') {
        alert('ദയവായി വിവരങ്ങളും തുകയും കൃത്യമായി നൽകുക!');
        return;
    }

    const btn = event.target;
    btn.innerText = "സേവ് ചെയ്യുന്നു...";
    btn.disabled = true;

    const formData = new URLSearchParams();
    formData.append('type', type);
    formData.append('desc', descInput.value);
    formData.append('amount', amountInput.value);

    fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if(data.status === "success") {
            alert("ഡാറ്റ വിജയകരമായി സേവ് ചെയ്തു!");
            descInput.value = '';
            amountInput.value = '';
            fetchData();
        } else {
            alert("എറർ: " + data.message);
        }
    })
    .catch(error => {
        alert("എറർ: ഡാറ്റ അയക്കാൻ കഴിഞ്ഞില്ല.");
        console.error(error);
    })
    .finally(() => {
        btn.innerText = type === 'income' ? "വരവ് ചേർക്കുക" : "ചിലവ് ചേർക്കുക";
        btn.disabled = false;
    });
}

function showDashboard() {
    document.getElementById('dashboard-view').style.display = 'block';
    document.getElementById('history-view').style.display = 'none';
    document.getElementById('btn-dash').classList.add('active-btn');
    document.getElementById('btn-hist').classList.remove('active-btn');
}

function showHistory() {
    document.getElementById('dashboard-view').style.display = 'none';
    document.getElementById('history-view').style.display = 'block';
    document.getElementById('btn-hist').classList.add('active-btn');
    document.getElementById('btn-dash').classList.remove('active-btn');
}

window.onload = fetchData;

