const ErrorEntry = require('../models/ErrorEntry');
const Solution = require('../models/Solution');
const AppError = require('../utils/appError');
const { createFingerprint } = require('../utils/fingerprint');
const { escapeRegex } = require('../utils/escapeRegex');
const { getSolutionsForError } = require('./solutionService');

function cleanTags(tags) {
  if (!Array.isArray(tags)) {
    return [];
  }
  const unique = new Set();
  for (const tag of tags) {
    const cleaned = tag.trim().toLowerCase();
    if (cleaned) {
      unique.add(cleaned);
    }
  }
  return Array.from(unique);
}

async function findSimilarErrors(normalizedText, excludeId) {
  const query = { $text: { $search: normalizedText } };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return ErrorEntry.find(query, { score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' } })
    .limit(5)
    .populate('createdBy', 'name email');
}

async function lookupError(rawText) {
  const { normalizedText, fingerprint } = createFingerprint(rawText);

  // Increment seenCount atomically when an exact fingerprint match exists.
  const exactMatch = await ErrorEntry.findOneAndUpdate(
    { fingerprint },
    { $inc: { seenCount: 1 } },
    { new: true }
  ).populate('createdBy', 'name email');

  const excludeId = exactMatch ? exactMatch._id : null;
  const similarMatches = await findSimilarErrors(normalizedText, excludeId);

  return {
    exactMatch,
    similarMatches,
  };
}

async function createError({ title, rawText, tags, userId }) {
  const { normalizedText, fingerprint } = createFingerprint(rawText);

  const existing = await ErrorEntry.findOne({ fingerprint });
  if (existing) {
    throw new AppError('This exact error already exists in FixLog', 409, {
      existingErrorId: existing._id.toString(),
    });
  }

  const errorEntry = await ErrorEntry.create({
    title,
    rawText,
    normalizedText,
    fingerprint,
    tags: cleanTags(tags),
    createdBy: userId,
  });

  return errorEntry.populate('createdBy', 'name email');
}

async function listErrors({ q, tag, page, limit }) {
  const filter = {};

  if (tag) {
    filter.tags = tag;
  }

  if (q) {
    const safePattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [
      { title: safePattern },
      { normalizedText: safePattern },
      { tags: safePattern },
    ];
  }

  const skip = (page - 1) * limit;
  const [errors, total] = await Promise.all([
    ErrorEntry.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'name email'),
    ErrorEntry.countDocuments(filter),
  ]);

  return {
    errors,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getTopErrors(limit) {
  return ErrorEntry.find()
    .sort({ seenCount: -1, createdAt: -1 })
    .limit(limit)
    .populate('createdBy', 'name email');
}

async function getErrorById(errorId, currentUserId) {
  const errorEntry = await ErrorEntry.findById(errorId).populate('createdBy', 'name email');
  if (!errorEntry) {
    throw new AppError('Error entry not found', 404);
  }

  const solutions = await getSolutionsForError(errorId, currentUserId);
  return { errorEntry, solutions };
}

async function updateError(errorId, updates, userId) {
  const errorEntry = await ErrorEntry.findById(errorId);
  if (!errorEntry) {
    throw new AppError('Error entry not found', 404);
  }

  if (errorEntry.createdBy.toString() !== userId) {
    throw new AppError('Only the author can edit this error', 403);
  }

  if (updates.title !== undefined) {
    errorEntry.title = updates.title;
  }
  if (updates.tags !== undefined) {
    errorEntry.tags = cleanTags(updates.tags);
  }
  if (updates.rawText !== undefined) {
    const { normalizedText, fingerprint } = createFingerprint(updates.rawText);
    errorEntry.rawText = updates.rawText;
    errorEntry.normalizedText = normalizedText;
    errorEntry.fingerprint = fingerprint;
  }

  await errorEntry.save();
  return errorEntry.populate('createdBy', 'name email');
}

async function deleteError(errorId, userId) {
  const errorEntry = await ErrorEntry.findById(errorId);
  if (!errorEntry) {
    throw new AppError('Error entry not found', 404);
  }

  if (errorEntry.createdBy.toString() !== userId) {
    throw new AppError('Only the author can delete this error', 403);
  }

  await Solution.deleteMany({ errorId });
  await errorEntry.deleteOne();
  return { deleted: true };
}

module.exports = {
  lookupError,
  findSimilarErrors,
  createError,
  listErrors,
  getTopErrors,
  getErrorById,
  updateError,
  deleteError,
};
