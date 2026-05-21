const cors = require("cors");

const defaultOrigins = [
  "http://localhost:4200",
  "http://localhost:4201",
];
const envOrigins = process.env.ALLOWED_ORIGINS?.split(",") || [];
const allowedOrigins = [...new Set([...defaultOrigins, ...envOrigins])]
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin: function (origin, cb) {
    if (!origin) {
      return cb(null, true);
    } else {
      if (allowedOrigins.includes(origin)) {
        return cb(null, true);
      } else {
        return cb(new Error("cors policy : origin not allowed"));
      }
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "PUT"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
module.exports = cors(corsOptions);
