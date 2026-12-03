const express = require('express');
const Joi = require('joi');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');

const router = express.Router();

const categories = ['electronics', 'clothing', 'food', 'other'];

const fullProductSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  price: Joi.number().greater(0).required(),
  category: Joi.string().valid(...categories).required(),
  stock: Joi.number().integer().min(0).default(0),
  description: Joi.string().max(500).allow('').optional()
});

const patchProductSchema = Joi.object({
  name: Joi.string().min(2).max(100),
  price: Joi.number().greater(0),
  category: Joi.string().valid(...categories),
  stock: Joi.number().integer().min(0),
  description: Joi.string().max(500).allow('')
}).min(1);

let products = [];
let nextId = 1;

function findProduct(id) {
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) return null;
  return products.find((p) => p.id === numId) || null;
}

router.get('/', (req, res) => {
  let result = [...products];

  const { category, minPrice, maxPrice } = req.query;

  if (category) {
    result = result.filter((p) => p.category === category);
  }

  if (minPrice !== undefined && minPrice !== '') {
    const min = Number(minPrice);
    if (!Number.isNaN(min)) {
      result = result.filter((p) => p.price >= min);
    }
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    const max = Number(maxPrice);
    if (!Number.isNaN(max)) {
      result = result.filter((p) => p.price <= max);
    }
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
  const total = result.length;
  const startIndex = (page - 1) * limit;
  const data = result.slice(startIndex, startIndex + limit);

  res.json({
    data,
    total,
    page,
    limit
  });
});

router.get('/:id', (req, res) => {
  const product = findProduct(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Товар не найден' });
  }
  res.json(product);
});

router.post('/', validate(fullProductSchema), (req, res) => {
  const newProduct = {
    id: nextId++,
    name: req.body.name,
    price: req.body.price,
    category: req.body.category,
    stock: req.body.stock ?? 0,
    description: req.body.description || '',
    imageUrl: null,
    createdAt: new Date().toISOString()
  };

  products.push(newProduct);
  res.status(201).json(newProduct);
});

router.put('/:id', validate(fullProductSchema), (req, res) => {
  const product = findProduct(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Товар не найден' });
  }

  product.name = req.body.name;
  product.price = req.body.price;
  product.category = req.body.category;
  product.stock = req.body.stock ?? 0;
  product.description = req.body.description || '';

  res.json(product);
});

router.patch('/:id', validate(patchProductSchema), (req, res) => {
  const product = findProduct(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Товар не найден' });
  }

  if (req.body.name !== undefined) product.name = req.body.name;
  if (req.body.price !== undefined) product.price = req.body.price;
  if (req.body.category !== undefined) product.category = req.body.category;
  if (req.body.stock !== undefined) product.stock = req.body.stock;
  if (req.body.description !== undefined) product.description = req.body.description;

  res.json(product);
});

router.delete('/:id', (req, res) => {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Товар не найден' });
  }

  const [deleted] = products.splice(index, 1);
  res.json({ deleted });
});

router.post('/:id/image', upload.single('image'), (req, res) => {
  const product = findProduct(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Товар не найден' });
  }

  if (!req.file) {
    return res.status(400).json({ error: 'Файл изображения не передан (поле image)' });
  }

  product.imageUrl = `/uploads/products/${req.file.filename}`;
  res.json(product);
});

module.exports = router;