require('dotenv').config();
const path = require('path');

module.exports = {
  port: process.env.PORT || 3000,
  uploadsDir: path.join(__dirname, '../../uploads'),
  productsUploadsDir: path.join(__dirname, '../../uploads/products')
};