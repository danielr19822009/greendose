const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate } = require('../middleware/auth');

router.post('/', authenticate, (req, res, next) => {
  if (req.user.role !== 'client') {
    return res.status(403).json({ error: 'Only clients can create orders' });
  }
  orderController.createOrder(req, res, next);
});

router.get('/my-orders', authenticate, (req, res, next) => {
  if (req.user.role !== 'client') {
    return res.status(403).json({ error: 'Access denied' });
  }
  orderController.getMyOrders(req, res, next);
});

router.get('/operator-orders', authenticate, (req, res, next) => {
  if (req.user.role !== 'operator') {
    return res.status(403).json({ error: 'Access denied' });
  }
  orderController.getOperatorOrders(req, res, next);
});

router.get('/all', authenticate, (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied' });
  }
  orderController.getAllOrders(req, res, next);
});

router.get('/:id', authenticate, orderController.getOrderById);

router.put('/:id/status', authenticate, (req, res, next) => {
  if (!['operator', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Access denied' });
  }
  orderController.updateOrderStatus(req, res, next);
});

router.put('/:id/assign', authenticate, (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied' });
  }
  orderController.assignOperator(req, res, next);
});

module.exports = router;