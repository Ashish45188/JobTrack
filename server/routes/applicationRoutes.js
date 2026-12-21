import mongoose from "mongoose";
import { Router } from "express";
import Application, {
  APPLICATION_STATUSES,
} from "../models/Application.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();
const APPLICATION_FIELDS = new Set([
  "company",
  "position",
  "status",
  "appliedAt",
  "location",
  "employmentType",
  "link",
  "notes",
]);
const STRING_LIMITS = {
  company: 100,
  position: 120,
  location: 120,
  employmentType: 60,
  link: 2048,
  notes: 2000,
};

function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  throw error;
}

function parseApplicationInput(body, partial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    badRequest("A valid application object is required.");
  }

  for (const key of Object.keys(body)) {
    if (!APPLICATION_FIELDS.has(key)) {
      badRequest(`Unsupported application field: ${key}.`);
    }
  }

  const result = {};
  for (const [field, limit] of Object.entries(STRING_LIMITS)) {
    if (body[field] === undefined) {
      if (!partial && (field === "company" || field === "position")) {
        badRequest(`${field} is required.`);
      }
      continue;
    }

    if (typeof body[field] !== "string") {
      badRequest(`${field} must be a string.`);
    }
    const value = body[field].trim();
    if (value.length > limit) {
      badRequest(`${field} must be no more than ${limit} characters.`);
    }
    if (!partial && (field === "company" || field === "position") && !value) {
      badRequest(`${field} is required.`);
    }
    if (field === "link" && value) {
      let parsedLink;
      try {
        parsedLink = new URL(value);
      } catch {
        badRequest("Application link must be a valid HTTP or HTTPS URL.");
      }
      if (!["http:", "https:"].includes(parsedLink.protocol)) {
        badRequest("Application link must be a valid HTTP or HTTPS URL.");
      }
    }
    result[field] = value;
  }

  if (body.status !== undefined) {
    if (!APPLICATION_STATUSES.includes(body.status)) {
      badRequest("Status must be Applied, Interview, Selected, or Rejected.");
    }
    result.status = body.status;
  } else if (!partial) {
    result.status = "Applied";
  }

  if (body.appliedAt !== undefined) {
    const appliedAt = new Date(body.appliedAt);
    if (Number.isNaN(appliedAt.getTime())) {
      badRequest("Applied date must be a valid date.");
    }
    result.appliedAt = appliedAt;
  } else if (!partial) {
    result.appliedAt = new Date();
  }

  if (partial && Object.keys(result).length === 0) {
    badRequest("Provide at least one application field to update.");
  }

  return result;
}

router.use(requireAuth);

router.get("/", async (request, response) => {
  const { search = "", status } = request.query;
  if (typeof search !== "string" || search.length > 100) {
    return response.status(400).json({
      success: false,
      message: "Search must be a string of 100 characters or fewer.",
    });
  }
  if (
    status !== undefined &&
    (typeof status !== "string" || !APPLICATION_STATUSES.includes(status))
  ) {
    return response.status(400).json({
      success: false,
      message: "Invalid application status filter.",
    });
  }

  const filter = { userId: request.userId };
  if (status) filter.status = status;
  if (search.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchPattern = new RegExp(escapedSearch, "i");
    filter.$or = [
      { company: searchPattern },
      { position: searchPattern },
      { location: searchPattern },
    ];
  }

  const applications = await Application.find(filter)
    .sort({ appliedAt: -1, createdAt: -1 })
    .lean();

  return response.json({ success: true, applications });
});

router.post("/", async (request, response) => {
  const application = await Application.create({
    ...parseApplicationInput(request.body),
    userId: request.userId,
  });

  return response.status(201).json({ success: true, application });
});

router.patch("/:id", async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(404).json({
      success: false,
      message: "Application not found.",
    });
  }

  const application = await Application.findOneAndUpdate(
    {
      _id: request.params.id,
      userId: request.userId,
    },
    parseApplicationInput(request.body, true),
    { new: true, runValidators: true },
  );

  if (!application) {
    return response.status(404).json({
      success: false,
      message: "Application not found.",
    });
  }

  return response.json({ success: true, application });
});

router.delete("/:id", async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(404).json({
      success: false,
      message: "Application not found.",
    });
  }

  const application = await Application.findOneAndDelete({
    _id: request.params.id,
    userId: request.userId,
  });
  if (!application) {
    return response.status(404).json({
      success: false,
      message: "Application not found.",
    });
  }

  return response.json({ success: true });
});

export default router;
