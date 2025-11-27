const express = require("express");
const router = express.Router();
router.get("/", (req,res) => res.json({ ok:true, msg:"transactions placeholder" }));
module.exports = router;
