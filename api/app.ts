import cors from "cors";
import express from "express";
import fs from "fs/promises";
import openlibrary from "./openlibrary";
import sqlite3 from "sqlite3";

const db = new sqlite3.Database("winnie.db");

(async () => {
  const schema = await fs.readFile("schema.sql", "utf-8");

  db.exec(schema, (err) => {
    if (err) {
      console.error(err);
      return;
    }
  });
})();

const app = express();
app.disable("x-powered-by");
app.use(cors());
app.use(express.json());

const api = express.Router();

api.get("/search", async (req, res) => {
  try {
    const query = req.query.q;
    const isQueryString = typeof query === "string";
    if (!isQueryString) {
      res.status(400).end();
      return;
    }
    const books = await openlibrary.search(query);
    res.json(books);
  } catch (err) {
    console.error(err);
    res.status(500).end();
  }
});

api.post("/request", (req, res) => {
  const title = req.body.title?.trim();
  const author = req.body.author?.trim();
  if (!title || !author) {
    res.status(400).json({ error: "Title and author are required" });
    return;
  }
  db.get(
    "SELECT * FROM requests WHERE title = ? AND author = ?",
    [title, author],
    (err, row) => {
      if (err) {
        console.error(err);
        res.status(500).json({ error: "Database error" });
        return;
      }
      if (row) {
        res.status(409).json({ error: "Book already requested" });
        return;
      }
      db.run(
        "INSERT INTO requests (title, author) VALUES (?, ?)",
        [title, author],
        function (err) {
          if (err) {
            console.error(err);
            res.status(500).json({ error: "Database insert error" });
            return;
          }
          res.status(201).json({ id: this.lastID, title, author });
        }
      );
    }
  );
});

api.get("/requests", (req, res) => {
  db.all("SELECT * FROM requests ORDER BY id DESC", (err, rows) => {
    if (err) {
      console.error(err);
      res.status(500).json({ error: "Database error" });
      return;
    }
    res.json({
      count: rows.length,
      requests: rows,
    });
  });
});

app.use("/api", api);

app.use((_, res) => {
  res.status(404).end();
});

export default app;
