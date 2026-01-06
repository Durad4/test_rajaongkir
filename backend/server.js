import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());


const API_KEY = process.env.KOMERCE_API_KEY;
const PORT = process.env.PORT || 3000;
const BASE_URL = "https://rajaongkir.komerce.id/api/v1";


// Ambil provinsi
app.get("/api/province", async (req, res) => {
const r = await fetch(`${BASE_URL}/destination/province`, {
headers: { key: API_KEY }
});
const data = await r.json();
res.json(data);
});


// Ambil kota berdasarkan provinsi
app.get("/api/city/:provinceId", async (req, res) => {
  try {
    const r = await fetch(
      `${BASE_URL}/destination/city/${req.params.provinceId}`,
      { headers: { key: API_KEY } }
    );

    if (!r.ok) {
      const text = await r.text();
      console.error("CITY API ERROR:", text);
      return res.status(500).json({
        error: "Gagal mengambil kota",
        detail: text
      });
    }

    const data = await r.json();
    res.json(data);

  } catch (err) {
    console.error("SERVER ERROR CITY:", err);
    res.status(500).json({ error: "Server error (city)" });
  }
});



// Cek ongkir
app.post("/api/cost", async (req, res) => {
  try {
    console.log("REQUEST BODY:", req.body); // DEBUG

    const params = new URLSearchParams();
    params.append("origin", String(req.body.origin));
    params.append("destination", String(req.body.destination));
    params.append("weight", String(req.body.weight));
    params.append("courier", String(req.body.courier));
    params.append("price", "lowest");

    const r = await fetch(
      "https://rajaongkir.komerce.id/api/v1/calculate/domestic-cost",
      {
        method: "POST",
        headers: {
          key: API_KEY,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: params.toString()
      }
    );

    const text = await r.text();
    console.log("KOMERCE RAW:", text); // DEBUG
    res.send(text);

  } catch (err) {
    console.error("COST ERROR:", err);
    res.status(500).json({ error: "Cost API error" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend jalan di http://localhost:${PORT}`);
});
