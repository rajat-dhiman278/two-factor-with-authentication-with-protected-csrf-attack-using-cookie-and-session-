import { z } from "zod";

const registerSchema = z.object({
  name: z
    .string()
    .min(3, { message: "Name must be atleast 3 characters long" }),
  email: z.email({ message: "Invalid email address" }).lowercase(),
  password: z.string().min(8, "Password must be atleast 8 characters long"),
});

const loginSchema = z.object({
  email: z.email({ message: "Invalid email address" }).lowercase(),
  password: z.string().min(8, "Password must be atleast 8 characters long"),
});

export { registerSchema, loginSchema };
