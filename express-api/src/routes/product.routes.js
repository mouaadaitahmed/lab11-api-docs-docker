const express = require('express');
const productController = require('../controllers/product.controller');
const {
  validateProductCreate,
  validateProductUpdate,
  validateProductWithCategory
} = require('../middlewares/validate');
const { authenticateToken, isAdmin } = require('../middlewares/auth');

const router = express.Router();

router.get('/', productController.getAllProducts);
router.post('/with-category', authenticateToken, validateProductWithCategory, productController.createProductWithCategory);
router.get('/:id', productController.getProductById);
router.post('/', authenticateToken, validateProductCreate, productController.createProduct);
router.put('/:id', authenticateToken, isAdmin, validateProductUpdate, productController.updateProduct);
router.patch('/:id', authenticateToken, isAdmin, validateProductUpdate, productController.updateProduct);
router.delete('/:id', authenticateToken, isAdmin, productController.deleteProduct);

module.exports = router;
