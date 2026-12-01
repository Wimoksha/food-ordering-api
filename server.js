require("dotenv").config();
const express = require("express");
const cors = require("cors");
const routes = require("./src/routes");
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", routes);
app.use((err,req,res,next) => {
 if (err instanceof SyntaxError && "body" in err) return res.status(400).json({success:false,message:"Invalid JSON request body"});
 console.error(err); res.status(500).json({success:false,message:"Internal server error"});
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Food Ordering API running at http://localhost:${PORT}`));
