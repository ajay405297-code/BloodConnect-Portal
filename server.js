const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const db = new Database("bloodconnect.db");
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

db.exec(`
  CREATE TABLE IF NOT EXISTS donors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, age INTEGER NOT NULL, blood_group TEXT NOT NULL,
    phone TEXT NOT NULL, city TEXT NOT NULL, available INTEGER DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient TEXT NOT NULL, blood_group TEXT NOT NULL, units INTEGER NOT NULL,
    hospital TEXT NOT NULL, city TEXT NOT NULL, phone TEXT NOT NULL,
    urgency TEXT NOT NULL, status TEXT DEFAULT 'Open',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

app.get("/api/donors", (req, res) => {
  const { bloodGroup, city } = req.query;
  let sql = "SELECT id,name,age,blood_group,city,available FROM donors WHERE available=1";
  const args = [];
  if (bloodGroup) { sql += " AND blood_group=?"; args.push(bloodGroup); }
  if (city) { sql += " AND city LIKE ?"; args.push(`%${city}%`); }
  res.json(db.prepare(sql + " ORDER BY created_at DESC").all(...args));
});

app.post("/api/donors", (req, res) => {
  const { name, age, blood_group, phone, city } = req.body;
  if (!name || !age || Number(age) < 18 || !blood_group || !phone || !city)
    return res.status(400).json({ error: "Complete all fields. Donors must be at least 18." });
}
         const exists = db.prepare("SELECT id FROM donors WHERE phone = ?").get(phone.trim());
if(exists){
  return res.ststus(400).json({error: "This number is already registered."});
}
  const result = db.prepare(
    "INSERT INTO donors(name,age,blood_group,phone,city) VALUES(?,?,?,?,?)"
  ).run(name.trim(), Number(age), blood_group, phone.trim(), city.trim());
  res.status(201).json({ id: result.lastInsertRowid, message: "Donor registered successfully." });
});

app.get("/api/requests", (req, res) => {
  res.json(db.prepare("SELECT * FROM requests ORDER BY created_at DESC").all());
});

app.post("/api/requests", (req, res) => {
  const { patient, blood_group, units, hospital, city, phone, urgency } = req.body;
  if (![patient,blood_group,units,hospital,city,phone,urgency].every(Boolean))
    return res.status(400).json({ error: "Please complete all request fields." });
  const result = db.prepare(
    "INSERT INTO requests(patient,blood_group,units,hospital,city,phone,urgency) VALUES(?,?,?,?,?,?,?)"
  ).run(patient.trim(), blood_group, Number(units), hospital.trim(), city.trim(), phone.trim(), urgency);
  res.status(201).json({ id: result.lastInsertRowid, message: "Blood request submitted." });
});

app.patch("/api/donors/:id/availability", (req, res) => {
  const available = req.body.available ? 1 : 0;
  const result = db.prepare("UPDATE donors SET available=? WHERE id=?").run(available, req.params.id);
  if (!result.changes) return res.status(404).json({ error: "Donor not found." });
  res.json({ message: "Availability updated." });
});

app.patch("/api/requests/:id/status", (req, res) => {
  const allowed = ["Open", "Fulfilled", "Cancelled"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ error: "Invalid status." });
  const result = db.prepare("UPDATE requests SET status=? WHERE id=?").run(req.body.status, req.params.id);
  if (!result.changes) return res.status(404).json({ error: "Request not found." });
  res.json({ message: "Request status updated." });
});

app.listen(PORT, () => console.log(`BloodConnect running at http://localhost:${PORT}`));
