import db from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const signup = (req, res) => {
  const { name, email, password, role } = req.body;
  const hash = bcrypt.hashSync(password, 10);

  db.query(
    "INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)",
    [name, email, hash, role],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json("Signup successful");
    }
  );
};

export const login = (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email=?",
    [email],
    (err, data) => {
      if (err) return res.status(500).json({ message: "Database error" });
      if (data.length === 0) return res.status(404).json({ message: "User not found" });

      const user = data[0];

      if (!bcrypt.compareSync(password, user.password))
        return res.status(401).json({ message: "Invalid credentials" });

      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "7d" } // اچھی پریکٹس: expiry شامل کریں
      );

      // ← یہاں تبدیلی: پورا user بھیجیں (password کے بغیر)
      const { password: _, ...userWithoutPassword } = user;

      res.json({
        token,
        user: userWithoutPassword  // name, email, id, role سب آ جائیں گے
      });
    }
  );
};