const Solution = require('../models/Solution');
const ErrorEntry = require('../models/ErrorEntry');
const AppError = require('../utils/appError');

// Computes vote counts and the current user's vote so the client does not have to.
function formatSolution(solution, currentUserId) {
  let workedCount = 0;
  let didntWorkCount = 0;
  let userVote = null;

  for (const vote of solution.votes) {
    if (vote.worked) {
      workedCount += 1;
    } else {
      didntWorkCount += 1;
    }

    if (currentUserId && vote.userId.toString() === currentUserId) {
      userVote = vote.worked;
    }
  }

  return {
    _id: solution._id,
    errorId: solution.errorId,
    cause: solution.cause,
    steps: solution.steps,
    createdBy: solution.createdBy,
    createdAt: solution.createdAt,
    updatedAt: solution.updatedAt,
    workedCount,
    didntWorkCount,
    score: workedCount - didntWorkCount,
    userVote,
  };
}

async function createSolution({ errorId, cause, steps, userId }) {
  const errorExists = await ErrorEntry.exists({ _id: errorId });
  if (!errorExists) {
    throw new AppError('Error entry not found', 404);
  }

  const solution = await Solution.create({
    errorId,
    cause,
    steps,
    createdBy: userId,
  });

  await solution.populate('createdBy', 'name email');
  return formatSolution(solution, userId);
}

async function getSolutionsForError(errorId, currentUserId) {
  const solutions = await Solution.find({ errorId })
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });

  const formatted = solutions.map((sol) => formatSolution(sol, currentUserId));

  // Rank highest-scoring solutions first.
  formatted.sort((a, b) => b.score - a.score);
  return formatted;
}

async function updateSolution(solutionId, updates, userId) {
  const solution = await Solution.findById(solutionId);
  if (!solution) {
    throw new AppError('Solution not found', 404);
  }

  if (solution.createdBy.toString() !== userId) {
    throw new AppError('Only the author can edit this solution', 403);
  }

  if (updates.cause !== undefined) {
    solution.cause = updates.cause;
  }
  if (updates.steps !== undefined) {
    solution.steps = updates.steps;
  }

  await solution.save();
  await solution.populate('createdBy', 'name email');
  return formatSolution(solution, userId);
}

async function deleteSolution(solutionId, userId) {
  const solution = await Solution.findById(solutionId);
  if (!solution) {
    throw new AppError('Solution not found', 404);
  }

  if (solution.createdBy.toString() !== userId) {
    throw new AppError('Only the author can delete this solution', 403);
  }

  await solution.deleteOne();
  return { deleted: true };
}

async function voteOnSolution(solutionId, userId, worked) {
  const solution = await Solution.findById(solutionId);
  if (!solution) {
    throw new AppError('Solution not found', 404);
  }

  let existingVote = null;
  for (const vote of solution.votes) {
    if (vote.userId.toString() === userId) {
      existingVote = vote;
      break;
    }
  }

  if (existingVote) {
    existingVote.worked = worked;
  } else {
    solution.votes.push({ userId, worked });
  }

  await solution.save();
  await solution.populate('createdBy', 'name email');
  return formatSolution(solution, userId);
}

module.exports = {
  createSolution,
  getSolutionsForError,
  updateSolution,
  deleteSolution,
  voteOnSolution,
};
