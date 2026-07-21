import { DoctorShare } from "../models/DoctorShare.js";
import { User } from "../models/Users.js";
import { SymptomLog } from "../models/SymptomLog.js";
import { Medication } from "../models/Medication.js";
import { Dose } from "../models/Dose.js";  // ✅ FIXED: DoseLog → Dose
import crypto from "crypto";

// ============================
// GENERATE UNIQUE TOKEN
// ============================
const generateShareToken = () => {
  return crypto.randomBytes(16).toString("hex");
};

// ============================
// CREATE DOCTOR SHARE LINK
// ============================
export const createDoctorShare = async (req, res) => {
  try {
    const patientId = req.user._id;
    const { doctorEmail, doctorName, expiresIn = "7d", permissions, maxViews = 10 } = req.body;

    if (!doctorEmail) {
      return res.status(400).json({
        success: false,
        message: "Doctor email is required",
      });
    }

    // Calculate expiry date
    const expiresAt = new Date();
    const days = parseInt(expiresIn) || 7;
    expiresAt.setDate(expiresAt.getDate() + days);

    // Generate unique token
    const shareToken = generateShareToken();

    const share = await DoctorShare.create({
      patientId,
      doctorEmail,
      doctorName: doctorName || doctorEmail,
      shareToken,
      expiresAt,
      maxViews,
      permissions: permissions || {
        viewSymptoms: true,
        viewMedications: true,
        viewLogs: true,
        viewSummary: true,
        viewAdherence: true,
        exportData: false,
      },
      isActive: true,
    });

    const shareLink = `${process.env.FRONTEND_URL || "http://localhost:5173"}/share/${shareToken}`;

    res.status(201).json({
      success: true,
      message: "Doctor share link created successfully!",
      data: {
        ...share.toObject(),
        shareLink,
      },
    });

  } catch (error) {
    console.error("❌ Create doctor share error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET ALL SHARES FOR PATIENT
// ============================
export const getPatientShares = async (req, res) => {
  try {
    const patientId = req.user._id;
    const shares = await DoctorShare.getPatientShares(patientId);

    res.status(200).json({
      success: true,
      count: shares.length,
      data: shares,
    });

  } catch (error) {
    console.error("❌ Get patient shares error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET SHARE BY TOKEN (For Doctor View)
// ============================
export const viewShareByToken = async (req, res) => {
  try {
    const { token } = req.params;

    // Find share by token
    const share = await DoctorShare.findOne({
      shareToken: token,
      isActive: true,
      deletedAt: null,
    });

    if (!share) {
      return res.status(404).json({
        success: false,
        message: "Share link not found or has been deactivated",
      });
    }

    // Check expiry
    if (share.expiresAt < new Date()) {
      return res.status(410).json({
        success: false,
        message: "This share link has expired",
      });
    }

    // Check view limit
    if (share.viewCount >= share.maxViews) {
      return res.status(410).json({
        success: false,
        message: "This share link has reached its maximum view limit",
      });
    }

    // Get patient data
    const patient = await User.findById(share.patientId)
      .select("firstName lastName dateOfBirth gender");

    // Get data based on permissions
    const data = {};

    if (share.permissions.viewSymptoms) {
      const symptoms = await SymptomLog.find({
        userId: share.patientId,
        isActive: true,
        deletedAt: null,
      })
        .sort({ loggedAt: -1 })
        .limit(50);
      data.symptoms = symptoms;
    }

    if (share.permissions.viewMedications) {
      const medications = await Medication.find({
        userId: share.patientId,
        active: true,
        deletedAt: null,
      });
      data.medications = medications;
    }

    if (share.permissions.viewAdherence) {
      const doses = await Dose.find({  // ✅ FIXED: DoseLog → Dose
        userId: share.patientId,
        deletedAt: null,
      });
      
      const total = doses.length;
      const taken = doses.filter(d => d.status === "taken").length;
      const missed = doses.filter(d => d.status === "missed").length;
      
      data.adherence = {
        total,
        taken,
        missed,
        adherenceRate: total > 0 ? Math.round((taken / total) * 100) : 0,
      };
    }

    // Update view count and audit trail
share.viewCount += 1;
share.auditTrail.push({
  doctorId: req.user?._id || null,
  doctorName: req.user?.firstName + " " + req.user?.lastName || "Unknown Doctor",
  doctorEmail: req.user?.email || "unknown",
  viewedAt: new Date(),
  ipAddress: req.ip || req.connection?.remoteAddress || req.headers['x-forwarded-for'] || "unknown",
  userAgent: req.get("user-agent") || req.headers['user-agent'] || "unknown",
  action: "view",
});
await share.save();

    // Patient info
    const patientData = {
      id: patient._id,
      name: `${patient.firstName} ${patient.lastName}`,
      age: patient.dateOfBirth ? Math.floor((Date.now() - patient.dateOfBirth.getTime()) / (365.25 * 24 * 60 * 60 * 1000)) : null,
      gender: patient.gender,
    };

    res.status(200).json({
      success: true,
      data: {
        patient: patientData,
        ...data,
        shareInfo: {
          viewedAt: new Date(),
          viewCount: share.viewCount,
          remainingViews: share.maxViews - share.viewCount,
        },
      },
    });

  } catch (error) {
    console.error("❌ View share error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// GET AUDIT TRAIL
// ============================
export const getAuditTrail = async (req, res) => {
  try {
    const { id } = req.params;
    const patientId = req.user._id;

    const share = await DoctorShare.findOne({
      _id: id,
      patientId,
      deletedAt: null,
    });

    if (!share) {
      return res.status(404).json({
        success: false,
        message: "Share not found",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        shareId: share._id,
        shareToken: share.shareToken,
        doctorEmail: share.doctorEmail,
        totalViews: share.viewCount,
        maxViews: share.maxViews,
        views: share.auditTrail,
        createdAt: share.createdAt,
      },
    });

  } catch (error) {
    console.error("❌ Get audit trail error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ============================
// REVOKE SHARE LINK
// ============================
export const revokeShare = async (req, res) => {
  try {
    const { id } = req.params;
    const patientId = req.user._id;

    const share = await DoctorShare.findOneAndUpdate(
      { _id: id, patientId },
      {
        $set: {
          isActive: false,
          deletedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!share) {
      return res.status(404).json({
        success: false,
        message: "Share not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Share link revoked successfully",
    });

  } catch (error) {
    console.error("❌ Revoke share error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};