import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

import app from "./app.js";

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Backend API is running on http://localhost:${PORT}`);
});