const express = require('express');
const errorController = require('../controllers/errorController');
const solutionController = require('../controllers/solutionController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const {
  lookupErrorSchema,
  createErrorSchema,
  updateErrorSchema,
  listErrorsQuerySchema,
  topErrorsQuerySchema,
} = require('../validators/errorValidator');
const { createSolutionSchema } = require('../validators/solutionValidator');

const router = express.Router();

// All error endpoints require a logged-in user.
router.use(requireAuth);

// Specific routes must come before /:id so "lookup" and "top" are not treated as IDs.
router.post('/lookup', validate(lookupErrorSchema), errorController.lookupError);
router.get('/top', validate(topErrorsQuerySchema, 'query'), errorController.getTopErrors);

router.get('/', validate(listErrorsQuerySchema, 'query'), errorController.listErrors);
router.post('/', validate(createErrorSchema), errorController.createError);
router.get('/:id', errorController.getErrorById);
router.patch('/:id', validate(updateErrorSchema), errorController.updateError);
router.delete('/:id', errorController.deleteError);

router.post(
  '/:id/solutions',
  validate(createSolutionSchema),
  solutionController.createSolution
);

module.exports = router;
