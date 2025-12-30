export const isAdmin = (req, res, next) => {
  console.log("req.user:", req.user); // ← یہ backend console میں دیکھیں

  
  if (!req.user || req.user.role.toLowerCase() !== "admin") {
    return res.status(403).json({ message: "Admin access only" });
  
  next();
};
  next();
};