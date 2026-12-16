// 3-ISHTIROKCHI: BACKEND - tizimga kirganini tekshiradi
const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  const token = (req.headers.authorization || '').split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Avval tizimga kiring' });
  }
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Sessiya tugagan, qaytadan kiring' });
  }
};
