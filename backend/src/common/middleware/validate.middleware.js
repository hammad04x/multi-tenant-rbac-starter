import { ZodError } from "zod";

const validate =
  (schema, source = "body") =>
  (req, res, next) => {
    try {
      const validatedData = schema.parse(req[source] || {});

      if (source === "body") {
        req.body = validatedData;
      } else {
        Object.keys(req[source] || {}).forEach((key) => delete req[source][key]);
        Object.assign(req[source] || {}, validatedData);
      }

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        }));

        return res.status(400).json({
          success: false,
          statusCode: 400,
          message: "Validation failed",
          errors,
        });
      }

      next(error);
    }
  };

export default validate;
