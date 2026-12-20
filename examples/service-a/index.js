const express = require("express");
const app = express();
app.get("/", (req, res) => res.json({ service: "service-a", express: require("express/package.json").version }));
app.listen(process.env.PORT || 3000);
