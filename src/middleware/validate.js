const validate = (schema) => (req, res, next) => {
  const toValidate = {
    body: req.body,
    query: req.query,
    params: req.params,
  };
  const result = schema.safeParse(toValidate);

  if (result.success) {
    req.validated = result.data;
    next();
    return;
  }

  const errors = result.error.flatten().fieldErrors;
  const message = Object.entries(errors)
    .map(([field, msgs]) => `${field}: ${(msgs || []).join(', ')}`)
    .join('; ');

  res.status(400).json({
    success: false,
    message: message || 'Validation failed',
  });
};

module.exports = { validate };
