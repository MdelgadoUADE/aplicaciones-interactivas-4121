// routes/consulta.routes.js
const express = require("express");
const router = express.Router();

const consultaController = require("../controllers/consulta.controller");
const { requireAuth, requireRole } = require("../middlewares/auth.middleware");
const { body } = require("express-validator");
const { manejarValidacion } = require("../middlewares/validation.middleware");

// Los límites coinciden con las columnas de la tabla `consulta`
const validarConsulta = [
  body("nombre")
    .trim()
    .notEmpty()
    .withMessage("El nombre es obligatorio")
    .bail()
    .isLength({ min: 2, max: 100 })
    .withMessage("El nombre debe tener entre 2 y 100 caracteres"),
  body("email")
    .trim()
    .isEmail()
    .withMessage("Email inválido")
    .bail()
    .isLength({ max: 255 })
    .withMessage("El email no puede superar los 255 caracteres")
    .normalizeEmail(),
  body("telefono")
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[0-9+()\-\s]{6,30}$/)
    .withMessage(
      "Teléfono inválido (solo números, espacios, +, - y paréntesis; hasta 30 caracteres)",
    ),
  body("asunto")
    .trim()
    .notEmpty()
    .withMessage("El asunto es obligatorio")
    .bail()
    .isLength({ min: 3, max: 150 })
    .withMessage("El asunto debe tener entre 3 y 150 caracteres"),
  body("mensaje")
    .trim()
    .notEmpty()
    .withMessage("El mensaje es obligatorio")
    .bail()
    .isLength({ min: 10, max: 2000 })
    .withMessage("El mensaje debe tener entre 10 y 2000 caracteres"),
];

const validarCambioEstado = [
  body("estado")
    .isIn(["pendiente", "leida", "respondida"])
    .withMessage("Estado inválido"),
];

// El comentario puede quedar vacío (así se borra el que había); sólo se
// controla el largo, que coincide con el máximo del mensaje.
const validarComentario = [
  body("comentario")
    .exists({ values: "null" })
    .withMessage("Falta el comentario")
    .bail()
    .isString()
    .withMessage("El comentario debe ser texto")
    .bail()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("El comentario no puede superar los 2000 caracteres"),
];

// Público: cualquier visitante puede mandar una consulta
router.post("/", validarConsulta, manejarValidacion, consultaController.crear);

// Solo admin
router.get("/", requireAuth, requireRole("admin"), consultaController.listar);
router.get(
  "/:id",
  requireAuth,
  requireRole("admin"),
  consultaController.obtenerPorId,
);
router.patch(
  "/:id/estado",
  requireAuth,
  requireRole("admin"),
  validarCambioEstado,
  manejarValidacion,
  consultaController.cambiarEstado,
);
router.patch(
  "/:id/comentario",
  requireAuth,
  requireRole("admin"),
  validarComentario,
  manejarValidacion,
  consultaController.cambiarComentario,
);
router.delete(
  "/:id",
  requireAuth,
  requireRole("admin"),
  consultaController.eliminar,
);

module.exports = router;
