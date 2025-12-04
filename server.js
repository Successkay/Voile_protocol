const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const fetch = require('node-fetch').default;
const app = express();
const port = 3000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/success", (req, res) => {
  res.sendFile(path.join(__dirname, "success.html"));
});

const googleURL = "https://script.google.com/macros/s/AKfycbwcX1HrCiUVzlzxNlCH62fH5Eyw5FlVZxUG8aLvxjVC-tMIhnR6n9_wC02QWHLM_W0bNg/exec";

app.post("/submit", async (req, res) => {
  const { email } = req.body;

  if (!email) return res.status(400).json({ error: "Email is required" });

  console.log("Received email:", email);

  try {
    const response = await fetch(googleURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();
    console.log("Google Sheet Response:", data);
    
    // Send JSON response with redirect URL
    return res.json({ 
      status: "success", 
      message: "Email submitted successfully!",
      redirectUrl: "/success"
    });
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({ error: "Failed to submit email" });
  }
});

app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
