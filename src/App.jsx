import { useState } from "react";
import "./App.css";

function App() {
  const [people, setPeople] = useState(["Aman", "Riya", "Karan"]);
  const [personName, setPersonName] = useState("");

  const [expenses, setExpenses] = useState([
    { id: 1, description: "Dinner", amount: 900, paidBy: "Aman" },
    { id: 2, description: "Snacks", amount: 300, paidBy: "Riya" },
  ]);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("Aman");

  const handleAddPerson = (e) => {
    e.preventDefault();
    const trimmed = personName.trim();
    if (!trimmed) return;
    if (people.length >= 6) {
      alert("Maximum 6 friends allowed in a group!");
      return;
    }
    if (people.includes(trimmed)) {
      alert("This friend is already in the group!");
      return;
    }
    setPeople([...people, trimmed]);
    setPersonName("");
    if (!paidBy) setPaidBy(trimmed);
  };

  const handleRemovePerson = (name) => {
    if (people.length <= 2) {
      alert("Keep at least 2 friends in the group!");
      return;
    }
    const updatedPeople = people.filter((p) => p !== name);
    setPeople(updatedPeople);
    setExpenses(expenses.filter((exp) => exp.paidBy !== name));
    if (paidBy === name) setPaidBy(updatedPeople[0]);
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!description.trim() || isNaN(numAmount) || numAmount <= 0 || !paidBy) {
      alert("Please fill in description, valid amount, and who paid.");
      return;
    }
    const newExpense = {
      id: Date.now(),
      description: description.trim(),
      amount: numAmount,
      paidBy,
    };
    setExpenses([newExpense, ...expenses]);
    setDescription("");
    setAmount("");
  };

  const handleDeleteExpense = (id) => {
    setExpenses(expenses.filter((exp) => exp.id !== id));
  };

  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const equalShare = people.length > 0 ? totalSpent / people.length : 0;

  const balances = people.map((person) => {
    const paid = expenses
      .filter((exp) => exp.paidBy === person)
      .reduce((sum, exp) => sum + exp.amount, 0);
    const balance = paid - equalShare;
    return { person, paid, balance };
  });

  return (
    <div className="app-container">
      <header className="header">
        <h1>
          Split<span>Easy</span>
        </h1>
        <p className="subtitle">
          Add shared expenses & instantly see who owes whom
        </p>
      </header>

      <main className="grid-layout">
        <section className="card">
          <h2>1. Group Members ({people.length}/6)</h2>
          <form onSubmit={handleAddPerson} className="inline-form">
            <input
              type="text"
              placeholder="Enter friend's name..."
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
            />
            <button type="submit" className="btn-gold">
              Add
            </button>
          </form>

          <div className="chips">
            {people.map((person) => (
              <div key={person} className="chip">
                <span>{person}</span>
                <button
                  type="button"
                  className="chip-remove"
                  onClick={() => handleRemovePerson(person)}
                  title="Remove"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2>2. Add Expense</h2>
          <form onSubmit={handleAddExpense} className="stack-form">
            <div className="form-group">
              <label>Description</label>
              <input
                type="text"
                placeholder="e.g., Dinner, Snacks, Taxi"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Amount (₹ / ৳)</label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Paid By</label>
                <select
                  value={paidBy}
                  onChange={(e) => setPaidBy(e.target.value)}
                >
                  {people.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="btn-gold full-width">
              Add Expense
            </button>
          </form>
        </section>

        <section className="card totals-card">
          <h2>3. Summary</h2>
          <div className="stats-grid">
            <div className="stat-box">
              <span className="stat-label">Total Spent</span>
              <span className="stat-value">
                {totalSpent.toFixed(2).replace(/\.00$/, "")}
              </span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Share Per Person</span>
              <span className="stat-value gold-text">
                {equalShare.toFixed(2).replace(/\.00$/, "")}
              </span>
            </div>
          </div>
        </section>

        <section className="card">
          <h2>4. Balance View</h2>
          <div className="balance-list">
            {balances.map(({ person, paid, balance }) => {
              const rounded = Math.round(balance * 100) / 100;
              const isOwed = rounded > 0;
              const isOwing = rounded < 0;
              return (
                <div key={person} className="balance-item">
                  <div>
                    <strong>{person}</strong>
                    <p className="paid-info">
                      Paid: {paid.toFixed(2).replace(/\.00$/, "")}
                    </p>
                  </div>
                  <div
                    className={`balance-badge ${
                      isOwed ? "owed" : isOwing ? "owes" : "settled"
                    }`}
                  >
                    {isOwed &&
                      `Is owed ${rounded.toFixed(2).replace(/\.00$/, "")}`}
                    {isOwing &&
                      `Owes ${Math.abs(rounded).toFixed(2).replace(/\.00$/, "")}`}
                    {!isOwed && !isOwing && "Settled up"}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card full-span">
          <h2>5. Expense List ({expenses.length})</h2>
          {expenses.length === 0 ? (
            <p className="empty-text">No expenses added yet.</p>
          ) : (
            <div className="expense-list">
              {expenses.map((exp) => (
                <div key={exp.id} className="expense-item">
                  <div>
                    <strong>{exp.description}</strong>
                    <p className="paid-info">Paid by {exp.paidBy}</p>
                  </div>
                  <div className="expense-right">
                    <span className="expense-amount">
                      {exp.amount.toFixed(2).replace(/\.00$/, "")}
                    </span>
                    <button
                      onClick={() => handleDeleteExpense(exp.id)}
                      className="btn-delete"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;