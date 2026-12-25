const errorService = require('../services/errorService');
const { sendSuccess } = require('../utils/response');

async function lookupError(req, res, next) {
  try {
    const result = await errorService.lookupError(req.body.rawText);
    return sendSuccess(res, result, 200);
  } catch (err) {
    return next(err);
  }
}

async function createError(req, res, next) {
  try {
    const errorEntry = await errorService.createError({
      title: req.body.title,
      rawText: req.body.rawText,
      tags: req.body.tags,
      userId: req.user.id,
    });
    return sendSuccess(res, { errorEntry }, 201);
  } catch (err) {
    return next(err);
  }
}

async function listErrors(req, res, next) {
  try {
    const result = await errorService.listErrors(req.query);
    return sendSuccess(res, result.errors, 200, result.meta);
  } catch (err) {
    return next(err);
  }
}

async function getTopErrors(req, res, next) {
  try {
    const errors = await errorService.getTopErrors(req.query.limit);
    return sendSuccess(res, errors, 200);
  } catch (err) {
    return next(err);
  }
}

async function getErrorById(req, res, next) {
  try {
    const result = await errorService.getErrorById(req.params.id, req.user.id);
    return sendSuccess(res, result, 200);
  } catch (err) {
    return next(err);
  }
}

async function updateError(req, res, next) {
  try {
    const errorEntry = await errorService.updateError(
      req.params.id,
      req.body,
      req.user.id
    );
    return sendSuccess(res, { errorEntry }, 200);
  } catch (err) {
    return next(err);
  }
}

async function deleteError(req, res, next) {
  try {
    const result = await errorService.deleteError(req.params.id, req.user.id);
    return sendSuccess(res, result, 200);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  lookupError,
  createError,
  listErrors,
  getTopErrors,
  getErrorById,
  updateError,
  deleteError,
};
