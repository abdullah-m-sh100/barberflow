export const validate = (schema, where = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[where]);
  if (!result.success) {
    return res.status(400).json({
      error: 'Check the highlighted fields.',
      fields: result.error.flatten().fieldErrors,
    });
  }
  req.valid = result.data;
  next();
};
