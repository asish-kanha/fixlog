const solutionService = require('../services/solutionService');
const { sendSuccess } = require('../utils/response');

async function createSolution(req, res, next) {
  try {
    const solution = await solutionService.createSolution({
      errorId: req.params.id,
      cause: req.body.cause,
      steps: req.body.steps,
      userId: req.user.id,
    });
    return sendSuccess(res, { solution }, 201);
  } catch (err) {
    return next(err);
  }
}

async function updateSolution(req, res, next) {
  try {
    const solution = await solutionService.updateSolution(
      req.params.id,
      req.body,
      req.user.id
    );
    return sendSuccess(res, { solution }, 200);
  } catch (err) {
    return next(err);
  }
}

async function deleteSolution(req, res, next) {
  try {
    const result = await solutionService.deleteSolution(req.params.id, req.user.id);
    return sendSuccess(res, result, 200);
  } catch (err) {
    return next(err);
  }
}

async function voteSolution(req, res, next) {
  try {
    const solution = await solutionService.voteOnSolution(
      req.params.id,
      req.user.id,
      req.body.worked
    );
    return sendSuccess(res, { solution }, 200);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createSolution,
  updateSolution,
  deleteSolution,
  voteSolution,
};
