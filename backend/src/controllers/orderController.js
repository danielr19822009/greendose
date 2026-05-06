const Order = require('../models/Order');
const Notification = require('../models/Notification');
const User = require('../models/User');

const createOrder = async (req, res) => {
  try {
    console.log('CreateOrder - user:', req.user);
    console.log('CreateOrder - body:', req.body);
    
    const { delivery_address, delivery_date, delivery_schedule, notes, items } = req.body;
    const client_id = req.user.id;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order items are required' });
    }

    const orderId = await Order.create({
      client_id,
      delivery_address: delivery_address || req.user.address,
      delivery_date,
      delivery_schedule,
      notes,
      items
    });

    await Notification.create({
      user_id: client_id,
      title: 'Order Created',
      message: `Your order #${orderId} has been created successfully`,
      type: 'success',
      related_order_id: orderId
    });

    const admins = await User.findByRole('admin');
    for (const admin of admins) {
      await Notification.create({
        user_id: admin.id,
        title: 'New Order',
        message: `New order #${orderId} has been placed`,
        type: 'info',
        related_order_id: orderId
      });
    }

    res.status(201).json({ message: 'Order created successfully', orderId });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Internal server error: ' + error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.findByClientId(req.user.id);
    res.json(orders);
  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (req.user.role === 'client' && order.client_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const orderId = req.params.id;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await Order.updateStatus(orderId, status, req.user.id, notes);

    await Notification.create({
      user_id: order.client_id,
      title: 'Order Status Updated',
      message: `Your order #${orderId} status changed to ${status}`,
      type: 'info',
      related_order_id: orderId
    });

    await Notification.notifyAdmins(
      'Order Status Changed',
      `Order #${orderId} status changed to ${status}`,
      'info',
      orderId
    );

    res.json({ message: 'Order status updated successfully' });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const assignOperator = async (req, res) => {
  try {
    const { operator_id } = req.body;
    const orderId = req.params.id;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await Order.assignOperator(orderId, operator_id);

    await Notification.create({
      user_id: operator_id,
      title: 'Order Assigned',
      message: `Order #${orderId} has been assigned to you`,
      type: 'info',
      related_order_id: orderId
    });

    await Notification.create({
      user_id: order.client_id,
      title: 'Order Assigned',
      message: `Your order #${orderId} has been assigned to a delivery person`,
      type: 'success',
      related_order_id: orderId
    });

    res.json({ message: 'Operator assigned successfully' });
  } catch (error) {
    console.error('Assign operator error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getOperatorOrders = async (req, res) => {
  try {
    const orders = await Order.findByOperatorId(req.user.id);
    res.json(orders);
  } catch (error) {
    console.error('Get operator orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const filters = {};
    if (req.query.status) filters.status = req.query.status;
    if (req.query.client_id) filters.client_id = req.query.client_id;
    if (req.query.operator_id) filters.operator_id = req.query.operator_id;

    const orders = await Order.findAll(filters);
    res.json(orders);
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  assignOperator,
  getOperatorOrders,
  getAllOrders
};
