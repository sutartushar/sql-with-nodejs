import express from "express";
import color from "colors";
import morgan from "morgan";
import mySQL from "mysql2/promise";
const app = express();
const port = 3000;

// Middleware to parse JSON bodies
app.use(express.json());
app.use(morgan("dev"));

app.set("view engine", "ejs");

// app.get("/about", (req, res) => {
//   res.render(`profile`,{name:"john",age:""});
// });

//!get all students
app.get("/list", async (req, res) => {
  try {
    const data = await pool.query("SELECT * FROM studentstable");
    if (!data) {
      return res.status(404).send({ error: "No data found", success: false });
    }
    res.status(200).send({
      success: true,
      message: "All records found",
      data: data[0],
      totalStudents: data[0].length,
    });
    console.log(data);
  } catch (error) {
    // *console.error("Error fetching student list:", error);
    res.status(500).send({ error: "Internal Server Error", success: false });
  }
});

//*--get single student by id
app.get("/list/:id", async (req, res) => {
  try {
    const studentId = req.params.id;
    if (!studentId) {
      return res
        .status(400)
        .send({ error: "Student ID not found", success: false });
    }
    const data = await pool.query("SELECT * FROM studentstable WHERE id = ?", [
      studentId,
    ]);
    if (!data) {
      return res.status(404).send({ error: "No data found", success: false });
    }

    res
      .status(200)
      .send({ success: true, message: "Record found", data: data[0] });
    console.log(data);
  } catch (error) {
    res.status(500).send({ error: "Internal Server Error", success: false });
  }
});

//*--create student
app.post("/create", async (req, res) => {
  try {
    const { name, roll_no, medium, gender } = req.body;
    if (!name || !roll_no || !medium || !gender) {
      return res
        .status(400)
        .send({ error: "All fields are required", success: false });
    }
    const data = await pool.query(
      "INSERT INTO studentstable (name,roll_no,medium,gender)VALUES(?,?,?,?)",
      [name, roll_no, medium, gender]
    );
    if (!data) {
      return res
        .status(500)
        .send({ error: "Failed to create student record", success: false });
    }
    res.status(201).send({
      success: true,
      message: "new Student record created successfully",
    });
    console.log(data);
  } catch (error) {
    res.status(500).send({ error: "Internal Server Error", success: false });
  }
});

// ?update student
app.put("/update/:id", async (req, res) => {
  try {
    const studentId = req.params.id;
    if (!studentId) {
      return res
        .status(400)
        .send({ error: "Student ID not found", success: false });
    }
    const { name, roll_no, medium, gender } = req.body;
    if (!name || !roll_no || !medium || !gender) {
      return res
        .status(400)
        .send({ error: "All fields are required", success: false });
    }

    console.log(req.body);
    const data = await pool.query(
      "UPDATE studentstable SET name = ? , roll_no = ? ,medium =?, gender = ? WHERE id =?",
      [name, roll_no, medium, gender, studentId]
    );
    if (!data) {
      return res
        .status(500)
        .send({ error: "Failed to update student record", success: false });
    }
    res
      .status(200)
      .send({ success: true, message: "Student record updated successfully" });
    console.log(data);
  } catch (error) {
    console.error("Error updating student record:", error);
    res.status(500).send({ error: "Internal Server Error", success: false });
  }
});

// !delete student
app.delete("/delete/:id", async (req, res) => {
  try {
    const studentId = req.params.id;
    if (!studentId) {
      return res
        .status(400)
        .send({ error: "Student ID not found", success: false });
    }
    await pool.query("DELETE FROM studentstable WHERE id = ?", [studentId]);
    res
      .status(200)
      .send({ success: true, message: "Student record deleted successfully" });
  } catch (error) {
    console.error("Error updating student record:", error);
    res.status(500).send({ error: "Internal Server Error", success: false });
  }
});

//TODO -- database connection
const pool = mySQL.createPool({
  host: "localhost",
  user: "root",
  password: "password@123",
  database: "students",
});

pool
  .query("SELECT 1")
  .then(() => {
    console.log("Database connected successfully".bgYellow.white);
    // Start server
    app.listen(port, () => {
      console.log(
        `Server is running on http://localhost:${port}`.bgMagenta.white
      );
    });
  })
  .catch((err) => {
    console.error("Unable to connect to the database:", err);
  });
