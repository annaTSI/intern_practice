const express = require("express");
const router = express.Router();
const path = require("path");
const rootDir = require("../utlis/path");

router.get("/add-products", (_req, res) => {
  res.sendFile(path.join(rootDir, "views", "add-products.html"));
});

router.post("/store-products", (_req, res) => {
  res.send("<b>Form Submitted</b>");
});
module.exports = router;
