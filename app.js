const express = require("express");
const path = require("node:path");
const adminRoutes = require("./routes/admin");
const shopRoutes = require("./routes/shop");

const app = express();
app.disable("x-powered-by");
app.use(express.urlencoded({ extended: false, limit: "10kb" }));
app.use("/habits/assets", express.static(path.join(__dirname, "public")));
app.get("/habits", (_req, res) => {
  res.sendFile(path.join(__dirname, "views", "habits.html"));
});
app.use("/admin", adminRoutes);
app.use(shopRoutes);
app.use((_req, res) => {
  res.status(404).sendFile(path.join(__dirname, "views", "404page.html"));
});

module.exports = app;
if (require.main === module) app.listen(3000);
