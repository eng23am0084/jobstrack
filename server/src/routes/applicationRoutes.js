const express = require("express");
const controller = require("../controllers/applicationController");
const validateId = require("../middleware/validateId");

const router = express.Router();

router.get("/health", (req, res) =>
  res.json({ success: true, status: "ok" })
);
router.get("/applications/stats", controller.getStats);
router.get("/applications", controller.getApplications);
router.get("/applications/:id", validateId, controller.getApplication);
router.post("/applications", controller.createApplication);
router.put("/applications/:id", validateId, controller.updateApplication);
router.delete("/applications/:id", validateId, controller.deleteApplication);

module.exports = router;
