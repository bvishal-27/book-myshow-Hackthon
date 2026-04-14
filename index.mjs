import express from "express";
import pg from "pg";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 8080;
const SECRET = "mysecretkey";

// ================= DB CONNECTION =================
const pool = new pg.Pool({
  host: "localhost",
  port: 5433,
  user: "postgres",
  password: "postgres",
  database: "sql_class_2_db",
});

// ================= AUTH MIDDLEWARE =================
function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    console.log("AUTH HEADER:", authHeader);

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).send({ error: "Token missing or invalid format" });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).send({ error: "Token not found" });
    }

    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;

    next();
  } catch (err) {
    console.error(err);
    res.status(401).send({ error: "Invalid token" });
  }
}

// ================= ROUTES =================

// Health check
app.get("/", (req, res) => {
  res.send("Server running 🚀");
});

// Get all seats
app.get("/seats", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM seats ORDER BY id");
    res.send(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: "Failed to fetch seats" });
  }
});

// ================= AUTH =================

// Register
app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existing = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (existing.rowCount > 0) {
      return res.status(400).send({ error: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const result = await pool.query(
      "INSERT INTO users(name, email, password) VALUES($1,$2,$3) RETURNING *",
      [name, email, hashed]
    );

    res.send({ message: "User registered", user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: "Register failed" });
  }
});

// Login
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rowCount === 0) {
      return res.status(400).send({ error: "User not found" });
    }

    const user = result.rows[0];

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).send({ error: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      SECRET,
      { expiresIn: "1h" }
    );

    res.send({ message: "Login successful", token });
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: "Login failed" });
  }
});

// ================= BOOK SEAT (PROTECTED) =================

app.put("/book/:id", authMiddleware, async (req, res) => {
  let conn;

  try {
    const seatId = parseInt(req.params.id); // ensure integer
    const userId = req.user.id;

    conn = await pool.connect();
    await conn.query("BEGIN");

    // Lock seat row
    const check = await conn.query(
      "SELECT * FROM seats WHERE id = $1 AND isbooked = 0 FOR UPDATE",
      [seatId]
    );

    if (check.rowCount === 0) {
      await conn.query("ROLLBACK");
      return res.status(400).send({ error: "Seat already booked" });
    }

    // Update seat
    await conn.query(
      "UPDATE seats SET isbooked = 1, name = $2 WHERE id = $1",
      [seatId, `user-${userId}`]
    );

    await conn.query("COMMIT");

    res.send({ message: "Seat booked successfully ✅" });
  } catch (err) {
    if (conn) await conn.query("ROLLBACK");
    console.error(err);
    res.status(500).send({ error: "Booking failed" });
  } finally {
    if (conn) conn.release();
  }
});

// ================= START SERVER =================
app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});