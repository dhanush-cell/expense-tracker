const router = require('express').Router();
const c = require('../controllers/expenseController');

// NOTE: static routes must be declared before '/:id'
router.get('/categories', c.getCategories);
router.get('/summary', c.getSummary);

router.route('/').get(c.getExpenses).post(c.createExpense);
router.route('/:id').get(c.getExpense).put(c.updateExpense).delete(c.deleteExpense);

module.exports = router;
