const express = require("express");
const app = express();

app.use(express.json());
app.use(express.static("public"));

// ===== CONFIG =====
let config = {
    RTP: 0.95,
    PAYOUT: 1.9
};

// ===== IMAGES =====
const HEAD_IMAGE = "https://raw.githubusercontent.com/fr-rabbi/img_assetZ/main/images__2__1-removebg-preview.png";
const TAIL_IMAGE = "https://raw.githubusercontent.com/fr-rabbi/img_assetZ/main/images__2__2-removebg-preview.png";

// ===== STATS =====
let stats = {
    totalGames: 0,
    totalBet: 0,
    totalPayout: 0
};

// ===== USER API =====
app.get("/toss", (req, res) => {
    const bet = parseFloat(req.query.bet);
    const choice = req.query.choice;

    if (!bet || !choice) {
        return res.json({ error: "Invalid request" });
    }

    const winProbability = config.RTP / config.PAYOUT;
    const random = Math.random();

    let result, win, payout = 0;

    if (random < winProbability) {
        result = choice;
        win = true;
        payout = bet * config.PAYOUT;
    } else {
        result = choice === "HEAD" ? "TAIL" : "HEAD";
        win = false;
    }

    const image = result === "HEAD" ? HEAD_IMAGE : TAIL_IMAGE;

    stats.totalGames++;
    stats.totalBet += bet;
    stats.totalPayout += payout;

    res.json({
        success: true,
        result,
        image,
        win,
        payout,
        balance_change: win ? payout - bet : -bet
    });
});

// ===== ADMIN KEY =====
const ADMIN_KEY = "112233";

// ===== GET CONFIG =====
app.get("/admin/config", (req, res) => {
    if (req.query.key !== ADMIN_KEY) return res.send("Unauthorized");
    res.json(config);
});

// ===== UPDATE CONFIG =====
app.post("/admin/config", (req, res) => {
    if (req.query.key !== ADMIN_KEY) return res.send("Unauthorized");

    config.RTP = req.body.RTP;
    config.PAYOUT = req.body.PAYOUT;

    res.json({ success: true, config });
});

// ===== STATS =====
app.get("/admin/stats", (req, res) => {
    if (req.query.key !== ADMIN_KEY) return res.send("Unauthorized");
    res.json(stats);
});

// ===== PORT FIX =====
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("🔥 Server running on " + PORT);
});
