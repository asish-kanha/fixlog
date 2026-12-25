const express = require('express');
const solutionController = require('../controllers/solutionController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');
const {
  updateSolutionSchema,
  voteSolutionSchema,
} = require('../validators/solutionValidator');

const router = express.Router();

router.use(requireAuth);

router.patch('/:id', validate(updateSolutionSchema), solutionController.updateSolution);
router.delete('/:id', solutionController.deleteSolution);
router.put('/:id/vote', validate(voteSolutionSchema), solutionController.voteSolution);

module.exports = router;
