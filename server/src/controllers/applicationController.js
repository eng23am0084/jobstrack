const Application = require("../models/Application");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const allowedFields = [
  "company",
  "role",
  "status",
  "location",
  "jobUrl",
  "salary",
  "appliedDate",
  "followUpDate",
  "notes",
];

function pickFields(body) {
  const picked = {};
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(body || {}, field)) {
      picked[field] = body[field];
    }
  }
  return picked;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

exports.createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create(pickFields(req.body));
  res.status(201).json({ success: true, data: application });
});

exports.getApplications = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) {
    const validStatuses = ["Wishlist", "Applied", "Interview", "Offer", "Rejected"];
    if (!validStatuses.includes(req.query.status)) {
      throw new AppError("Invalid status", 400);
    }
    filter.status = req.query.status;
  }
  if (req.query.q && req.query.q.trim()) {
    const safeQuery = escapeRegex(req.query.q.trim());
    filter.$or = [
      { company: { $regex: safeQuery, $options: "i" } },
      { role: { $regex: safeQuery, $options: "i" } },
    ];
  }

  const sortValue = req.query.sort || "-appliedDate";
  const allowedSorts = ["appliedDate", "-appliedDate", "company", "-company"];
  if (!allowedSorts.includes(sortValue)) {
    throw new AppError("Invalid sort value", 400);
  }

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const requestedLimit = Number.parseInt(req.query.limit, 10) || 10;
  const limit = Math.min(100, Math.max(1, requestedLimit));
  const skip = (page - 1) * limit;

  const [applications, total] = await Promise.all([
    Application.find(filter).sort(sortValue).skip(skip).limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: applications,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

exports.getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) throw new AppError("Application not found", 404);
  res.json({ success: true, data: application });
});

exports.updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndUpdate(
    req.params.id,
    pickFields(req.body),
    { new: true, runValidators: true }
  );
  if (!application) throw new AppError("Application not found", 404);
  res.json({ success: true, data: application });
});

exports.deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) throw new AppError("Application not found", 404);
  res.json({ success: true, message: "Application deleted" });
});

exports.getStats = asyncHandler(async (req, res) => {
  const statuses = ["Wishlist", "Applied", "Interview", "Offer", "Rejected"];
  const rows = await Application.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
  const counts = Object.fromEntries(statuses.map((status) => [status, 0]));
  counts.total = await Application.countDocuments();
  for (const row of rows) counts[row._id] = row.count;
  res.json({ success: true, data: counts });
});
