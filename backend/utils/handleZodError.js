export const handleZodError = (res, validation) => {
  if (validation.success) return false; // ✅ No error, continue

  const zodError = validation.error;
  let allErrors = [];

  if (zodError.issues && Array.isArray(zodError.issues)) {
    allErrors = zodError.issues.map((issue) => ({
      field: issue.path?.join(".") || "unknown",
      message: issue.message || "Validation error",
      code: issue.code,
    }));
  }

  // 🔥 Return structured error response
  res.status(400).json({
    success: false,
    errorCount: allErrors.length,
    errors: allErrors,
  });

  return true;
};
