const Joi = require("joi");

const text = (max) => Joi.string().trim().max(max);

const contactSchema = Joi.object({
  name: text(80).min(2).required().messages({ "string.empty": "Please write your name.", "string.min": "Please write your name." }),
  phone: Joi.string()
    .trim()
    .pattern(/^\+?[0-9][0-9\s-]{6,18}$/)
    .allow("")
    .messages({ "string.pattern.base": "Please write a valid phone number." }),
  email: Joi.string().trim().email({ tlds: false }).max(120).required().messages({
    "string.empty": "Please write your email.",
    "string.email": "Please write a valid email.",
  }),
  subject: text(120).min(2).required().messages({ "string.empty": "Please write a subject.", "string.min": "Please write a subject." }),
  message: text(3000).min(10).required().messages({
    "string.empty": "Please write a message.",
    "string.min": "Please write a little more (at least 10 characters).",
  }),
  website: Joi.string().allow(""), // honeypot: real people never see this field
});

const loginSchema = Joi.object({
  username: text(60).required(),
  password: Joi.string().max(200).required(),
});

// Returns { value, errors } where errors is { field: message }
function check(schema, body) {
  const { value, error } = schema.validate(body || {}, { abortEarly: false, stripUnknown: true });
  if (!error) return { value, errors: null };
  const errors = {};
  for (const d of error.details) {
    const key = d.path[0];
    if (!errors[key]) errors[key] = d.message.replace(/"/g, "");
  }
  return { value, errors };
}

module.exports = { contactSchema, loginSchema, check };
