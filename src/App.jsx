import { useState } from "react";
import "./App.css";

const THEMES = ["Trip", "Hostel Mess", "Flat Rent", "Party"];

function App() {
  const [theme, setTheme] = useState("Trip");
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
      alert("Maximum 6 friends allowed in a group.");
      return;
    }
    if (people.includes(trimmed)) {
      alert("This friend is already in the group.");
      return;
    }
    const nextPeople = [...people, trimmed];
    setPeople(nextPeople);
    setPersonName("");
    if (!nextPeople.includes(paidBy)) {
      setPaidBy(trimmed);
    }
  };

  const handleRemovePerson = (name) => {
    if (people.length <= 2) {
      alert("Keep at least 2 friends in the group.");
      return;
    }
    const nextPeople = people.filter((p) => p !== name);
    setPeople(nextPeople);
    setExpenses((prev) => prev.filter((exp) => exp.paidBy !== name));
    if (paidBy === name) {
      setPaidBy(nextPeople[0]);
    }
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!description.trim() || Number.isNaN(numAmount) || numAmount <= 0 || !paidBy) {
      alert("Please enter description, valid amount, and who paid.");
      return;
    }
    const newExpense = {
      id: Date.now(),
      description: description.trim(),
      amount: numAmount,
      paidBy,
    };
    setExpenses((prev) => [newExpense, ...prev]);
    setDescription("");
    setAmount("");
  };

  const handleDeleteExpense = (id) => {
    setExpenses((prev) => prev.filter((exp) => exp.id !== id));
  };

  const formatNum = (val) => {
    const rounded = Math.round(val * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
  };

  const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const equalShare = people.length > 0 ? totalSpent / people.length : 0;

  const balances = people.map((person) => {
    const paid = expenses
      .filter((exp) => exp.paidBy === person)
      .reduce((sum, exp) => sum + exp.amount, 0);
    const balance = Math.round((paid - equalShare) * 100) / 100;
    return { person, paid, balance };
  });

  return (
    <div className="app-container">
      <header className="header">
        <div className="theme-pills" role="group" aria-label="Theme">
          {THEMES.map((item) => (
            <button
              key={item}
              type="button"
              className={`theme-pill ${theme === item ? "active" : ""}`}
              onClick={() => setTheme(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <h1>
          Split<span>Easy</span>
        </h1>
        <p className="subtitle">
          {theme} expense tracker — add shared expenses &amp; see who owes whom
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
              <label htmlFor="desc">Description</label>
              <input
                id="desc"
                type="text"
                placeholder="e.g., Dinner, Snacks, Taxi"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="amt">Amount</label>
                <input
                  id="amt"
                  type="number"
                  step="any"
                  min="0"
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="paidBy">Paid By</label>
                <select
                  id="paidBy"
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

        <section className="card">
          <h2>3. Summary</h2>
          <div className="stats-grid">
            <div className="stat-box">
              <span className="stat-label">Total Spent</span>
              <span className="stat-value">{formatNum(totalSpent)}</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Share Per Person</span>
              <span className="stat-value gold-text">{formatNum(equalShare)}</span>
            </div>
          </div>
        </section>

        <section className="card">
          <h2>4. Balance View</h2>
          <div className="balance-list">
            {balances.map(({ person, paid, balance }) => {
              const isOwed = balance > 0;
              const isOwing = balance < 0;
              return (
                <div key={person} className="balance-item">
                  <div>
                    <strong>{person}</strong>
                    <p className="paid-info">Paid: {formatNum(paid)}</p>
                  </div>
                  <div
                    className={`balance-badge ${
                      isOwed ? "owed" : isOwing ? "owes" : "settled"
                    }`}
                  >
                    {isOwed && `Is owed ${formatNum(balance)}`}
                    {isOwing && `Owes ${formatNum(Math.abs(balance))}`}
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
                    <span className="expense-amount">{formatNum(exp.amount)}</span>
                    <button
                      type="button"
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