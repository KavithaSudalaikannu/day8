const express = require("express");
const { MongoClient } = require("mongodb");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;           // <— port
const MONGO_URL = "mongodb://127.0.0.1:27017";   // <— DB URL
const DB_NAME = "schoolDB";

const client = new MongoClient(MONGO_URL);

async function main() {
  await client.connect();
  console.log("✅ Connected to MongoDB");
  const db = client.db(DB_NAME);
  const students = db.collection("students");

  // health check
  app.get("/", (req, res) => res.send("API is up ✅"));

  // CRUD
  app.post("/students", async (req, res) => res.send(await students.insertOne(req.body)));
  app.get("/students", async (req, res) => res.send(await students.find().toArray()));
  app.put("/students/:rollNo", async (req, res) => {
    const rollNo = parseInt(req.params.rollNo);
    res.send(await students.updateOne({ rollNo }, { $set: req.body }));
  });
  app.delete("/students/:rollNo", async (req, res) => {
    const rollNo = parseInt(req.params.rollNo);
    res.send(await students.deleteOne({ rollNo }));
  });
  app.get("/students/average", async (req, res) => {
    res.send(
      await students.aggregate([{ $group: { _id: "$department", avgMarks: { $avg: "$marks" } } }]).toArray()
    );
  });

  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });
}

main().catch(err => {
  console.error("DB connect failed:", err);
  process.exit(1);
});
