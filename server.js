require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const Email = "danish1326.be23@chitkarauniversity.edu.in";

// Fibonacci
function getFibonacci(n) {
  if (n < 0) return [];
  let arr = [0, 1];
  for (let i = 2; i < n; i++) {
    arr.push(arr[i - 1] + arr[i - 2]);
  }
  return arr.slice(0, n + 1);
}

// Prime 
function getPrimes(arr) {
  const isPrime = (num) => {
    if (num < 2) return false;
    for (let i = 2; i * i <= num; i++) {
      if (num % i === 0) return false;
    }
    return true;
  };

  return arr.filter(isPrime);
}

// HCF
function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function getHCF(arr) {
  return arr.reduce((acc, val) => gcd(acc, val));
}

// LCM
function getLCM(arr) {
  const lcm = (a, b) => (a * b) / gcd(a, b);
  return arr.reduce((acc, val) => lcm(acc, val));
}

async function getAIResponse(question) {
  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_KEY}`,
      {
        contents: [
          {
            role: "user",
            parts: [{ text: `${question} Answer in one word only.` }]
          }
        ]
      }
    );

    return response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "No response";

  } catch (error) {
    console.log("Gemini Error:");
    console.log(error.response?.data || error.message);
    throw error;
  }
}

//Routes

app.get("/health", (req, res) => {
  return res.status(200).json({
    is_success: true,
    official_email: Email,
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    const keys = Object.keys(req.body);

    // One key allowed
    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        message: "Provide exactly one key",
      });
    }

    const key = keys[0];
    const value = req.body[key];
    let result;

    switch (key) {
      case "fibonacci":
        if (typeof value !== "number")
          throw new Error("fibonacci must be integer");
        result = getFibonacci(value);
        break;

      case "prime":
        if (!Array.isArray(value))
          throw new Error("prime must be array");
        result = getPrimes(value);
        break;

      case "hcf":
        if (!Array.isArray(value))
          throw new Error("hcf must be array");
        result = getHCF(value);
        break;

      case "lcm":
        if (!Array.isArray(value))
          throw new Error("lcm must be array");
        result = getLCM(value);
        break;

      case "AI":
        if (typeof value !== "string")
          throw new Error("AI must be string");
        result = await getAIResponse(value);
        break;

      default:
        return res.status(400).json({
          is_success: false,
          message: "Invalid key",
        });
    }

    return res.status(200).json({
      is_success: true,
      official_email: Email,
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      is_success: false,
      message: error.message,
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));