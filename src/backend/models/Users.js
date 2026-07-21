import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import encrypt from "mongoose-encryption";

const UserSchema = new mongoose.Schema(
  {
    // ============================
    // PERSONAL INFORMATION
    // ============================
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      minlength: [2, "First name must be at least 2 characters"],
      maxlength: [50, "First name cannot exceed 50 characters"],
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
      minlength: [2, "Last name must be at least 2 characters"],
      maxlength: [50, "Last name cannot exceed 50 characters"],
    },
    
    name: {
      type: String,
      trim: true,
    },

    // ============================
    // AUTHENTICATION
    // ============================
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      unique: true,
      match: [/.+@.+\..+/, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },

    // ============================
    // ROLE & PROFILE
    // ============================
    role: {
      type: String,
      required: [true, "Role is required"],
      enum: ["patient", "caregiver", "doctor"],
    },
    dateOfBirth: {
      type: Date,
      required: [true, "Date of birth is required"],
      validate: {
        validator: function(value) {
          const age = Math.floor((Date.now() - value.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
          return age >= 0 && age <= 120;
        },
        message: "Please enter a valid date of birth (age between 0-120)",
      },
    },
    gender: {
      type: String,
      enum: ["male", "female", "non-binary", "prefer-not-to-say"],
      default: "prefer-not-to-say",
    },

    // ============================
    // CONTACT INFORMATION
    // ============================
    phone: {
      type: String,
      trim: true,
      validate: {
        validator: (v) => v == null || v.length === 0 || v.replace(/\D/g, "").length >= 10,
        message: "Phone must contain at least 10 digits",
      },
    },
    address: {
      street: { 
        type: String, 
        trim: true,
        maxlength: [200, "Street address cannot exceed 200 characters"],
      },
      city: { 
        type: String, 
        trim: true,
        maxlength: [100, "City cannot exceed 100 characters"],
      },
      state: { 
        type: String, 
        trim: true,
        maxlength: [50, "State cannot exceed 50 characters"],
      },
      zipCode: { 
        type: String, 
        trim: true,
        match: [/^\d{5}(-\d{4})?$/, "Please enter a valid zip code"],
      },
      country: { 
        type: String, 
        trim: true, 
        default: "USA",
        maxlength: [100, "Country cannot exceed 100 characters"],
      },
    },

    // ============================
    // EMERGENCY CONTACT
    // ============================
    emergencyContact: {
      name: { 
        type: String, 
        trim: true,
        maxlength: [100, "Emergency contact name cannot exceed 100 characters"],
      },
      relationship: { 
        type: String, 
        trim: true,
        maxlength: [50, "Relationship cannot exceed 50 characters"],
      },
      phone: { 
        type: String, 
        trim: true,
        validate: {
          validator: (v) => v == null || v.length === 0 || v.replace(/\D/g, "").length >= 10,
          message: "Emergency contact phone must contain at least 10 digits",
        },
      },
    },

    // ============================
    // MEDICAL HISTORY (Encrypted)
    // ============================
    medicalHistory: {
      conditions: [{
        name: { 
          type: String, 
          required: true,
          maxlength: [100, "Condition name cannot exceed 100 characters"],
        },
        diagnosedDate: { 
          type: Date,
          validate: {
            validator: function(value) {
              return !value || value <= new Date();
            },
            message: "Diagnosed date cannot be in the future",
          },
        },
        status: { 
          type: String, 
          enum: ["active", "managed", "resolved", "chronic"],
          default: "active",
        },
        notes: { 
          type: String, 
          trim: true,
          maxlength: [500, "Notes cannot exceed 500 characters"],
        },
      }],
      allergies: [{
        name: { 
          type: String, 
          required: true,
          maxlength: [100, "Allergy name cannot exceed 100 characters"],
        },
        reaction: { 
          type: String, 
          trim: true,
          maxlength: [200, "Reaction description cannot exceed 200 characters"],
        },
        severity: { 
          type: String, 
          enum: ["mild", "moderate", "severe", "life-threatening"],
          default: "moderate",
        },
      }],
      surgeries: [{
        name: { 
          type: String, 
          required: true,
          maxlength: [100, "Surgery name cannot exceed 100 characters"],
        },
        date: { 
          type: Date,
          validate: {
            validator: function(value) {
              return !value || value <= new Date();
            },
            message: "Surgery date cannot be in the future",
          },
        },
        hospital: { 
          type: String, 
          trim: true,
          maxlength: [200, "Hospital name cannot exceed 200 characters"],
        },
        notes: { 
          type: String, 
          trim: true,
          maxlength: [500, "Notes cannot exceed 500 characters"],
        },
      }],
    },

    // ============================
    // ENCRYPTED NOTES
    // ============================
    encryptedNotes: {
      type: String,
      default: "",
    },
    personalNotes: {
      type: String,
      default: "",
    },

    // ============================
    // USER PREFERENCES
    // ============================
    preferences: {
      language: { 
        type: String, 
        default: "en",
        enum: ["en", "es", "fr", "de", "zh", "ar", "hi", "ur"],
      },
      timezone: { 
        type: String, 
        default: "UTC",
        validate: {
          validator: (v) => {
            try {
              Intl.DateTimeFormat(undefined, { timeZone: v });
              return true;
            } catch {
              return false;
            }
          },
          message: "Please provide a valid timezone",
        },
      },
      reminderPrefs: {
        email: { type: Boolean, default: true },
        sms: { type: Boolean, default: false },
        push: { type: Boolean, default: true },
      },
      notificationFrequency: {
        type: String,
        enum: ["realtime", "hourly", "daily"],
        default: "realtime",
      },
    },

    // ============================
    // ACCOUNT STATUS
    // ============================
    isActive: {
      type: Boolean,
      default: true,
    },
    isPhoneVerified: {
      type: Boolean,
      default: false,
    },
    lastLogin: {
      type: Date,
    },
    profilePicture: {
      type: String,
      validate: {
        validator: (v) => v == null || v.length === 0 || /^https?:\/\/.+/.test(v),
        message: "Profile picture must be a valid URL",
      },
    },

    // ============================
    // EMAIL VERIFICATION
    // ============================
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      select: false,
    },
    emailVerificationExpiry: {
      type: Date,
      select: false,
    },

    // ============================
    // PASSWORD RESET
    // ============================
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpiry: {
      type: Date,
      select: false,
    },

    // ============================
    // REFRESH TOKENS
    // ============================
    refreshToken: {
      type: String,
      select: false,
    },

    // ============================
    // LOGIN ATTEMPT TRACKING
    // ============================
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },

    // ============================
    // AUDIT / REFERRAL
    // ============================
    createdBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      default: null 
    },
    lastModifiedBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      default: null 
    },

    // ============================
    // SOFT DELETE
    // ============================
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ============================
// INDEXES
// ============================
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ role: 1 });
UserSchema.index({ firstName: 1, lastName: 1 });
UserSchema.index({ "address.city": 1 });
UserSchema.index({ "medicalHistory.conditions.name": 1 });
UserSchema.index({ "emergencyContact.phone": 1 });
UserSchema.index({ deletedAt: 1 });
UserSchema.index({ isActive: 1, role: 1 });
UserSchema.index({ resetPasswordToken: 1 }, { sparse: true });
UserSchema.index({ emailVerificationToken: 1 }, { sparse: true });
UserSchema.index({ refreshToken: 1 }, { sparse: true });
UserSchema.index({ lockUntil: 1 });

// ============================
// MIDDLEWARE
// ============================
UserSchema.pre("save", async function(next) {
  if (this.isModified("password")) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  
  if (!this.name && this.firstName && this.lastName) {
    this.name = `${this.firstName} ${this.lastName}`;
  }
  
  next();
});

// ============================
// ✅ ENCRYPTION PLUGIN - WITH NEW BASE64 KEYS
// ============================
// Keys generated on: 2026-07-18
const encKey = process.env.ENCRYPTION_KEY || "Q4xDyU2m5DmsRemKFfHTslWgcHSeu9P3lu5wfLoDGGc=";
const signKey = process.env.SIGN_KEY || "GaWRu62OOUm30sjIfgvT1X/fo/rrjRovnd2BGWmkYT7DDhH23rQ0amqpzUNTjecZZdco9z5XCaM3A3Frewt2Qg==";

console.log(" ENCRYPTION_KEY length:", encKey ? encKey.length : 0);
console.log(" SIGN_KEY length:", signKey ? signKey.length : 0);

if (encKey && signKey && encKey.length > 30 && signKey.length > 60) {
  UserSchema.plugin(encrypt, {
    encryptionKey: encKey,
    signingKey: signKey,
    encryptedFields: [
      "medicalHistory",
      "encryptedNotes",
      "personalNotes",
    ],
  });
  console.log(" Encryption enabled for User schema ");
} else {
  console.warn(" Encryption keys not found or invalid length.");
  console.warn(" ENCRYPTION_KEY should be 32 bytes base64 (~44 chars)");
  console.warn(" SIGN_KEY should be 64 bytes base64 (~88 chars)");
  console.warn(" Current ENCRYPTION_KEY length:", encKey ? encKey.length : 0);
  console.warn(" Current SIGN_KEY length:", signKey ? signKey.length : 0);
}

// ============================
// INSTANCE METHODS
// ============================
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

UserSchema.methods.hasRole = function(role) {
  return this.role === role;
};

UserSchema.methods.isPatient = function() {
  return this.role === "patient";
};

UserSchema.methods.isCaregiver = function() {
  return this.role === "caregiver";
};

UserSchema.methods.isDoctor = function() {
  return this.role === "doctor";
};

UserSchema.methods.getAge = function() {
  if (!this.dateOfBirth) return null;
  return Math.floor((Date.now() - this.dateOfBirth.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
};

UserSchema.methods.isDeleted = function() {
  return this.deletedAt !== null;
};

UserSchema.methods.getEmailVerified = function() {
  return this.isEmailVerified === true;
};

UserSchema.methods.isLocked = function() {
  return this.lockUntil && this.lockUntil > new Date();
};

UserSchema.methods.getLockTimeRemaining = function() {
  if (!this.lockUntil || this.lockUntil < new Date()) return 0;
  return Math.ceil((this.lockUntil - new Date()) / 1000 / 60);
};

UserSchema.methods.incrementLoginAttempts = async function() {
  this.loginAttempts += 1;
  if (this.loginAttempts >= 5) {
    this.lockUntil = new Date(Date.now() + 30 * 60 * 1000);
  }
  return await this.save();
};

UserSchema.methods.resetLoginAttempts = async function() {
  this.loginAttempts = 0;
  this.lockUntil = null;
  return await this.save();
};

UserSchema.methods.softDelete = async function() {
  this.deletedAt = new Date();
  this.isActive = false;
  return await this.save();
};

UserSchema.methods.restore = async function() {
  this.deletedAt = null;
  this.isActive = true;
  return await this.save();
};

// ============================
// STATIC METHODS
// ============================
UserSchema.statics.findActive = function() {
  return this.find({ isActive: true, deletedAt: null });
};

UserSchema.statics.findByRole = function(role) {
  return this.find({ role, isActive: true, deletedAt: null });
};

UserSchema.statics.findPatients = function() {
  return this.findByRole("patient");
};

UserSchema.statics.findCaregivers = function() {
  return this.findByRole("caregiver");
};

UserSchema.statics.findDoctors = function() {
  return this.findByRole("doctor");
};

UserSchema.statics.search = function(query) {
  return this.find({
    $or: [
      { firstName: { $regex: query, $options: "i" } },
      { lastName: { $regex: query, $options: "i" } },
      { email: { $regex: query, $options: "i" } },
      { name: { $regex: query, $options: "i" } },
    ],
    isActive: true,
    deletedAt: null,
  });
};

UserSchema.statics.findByVerificationToken = function(token) {
  return this.findOne({
    emailVerificationToken: token,
    emailVerificationExpiry: { $gt: new Date() },
    isActive: true,
    deletedAt: null,
  });
};

UserSchema.statics.findByResetToken = function(token) {
  return this.findOne({
    resetPasswordToken: token,
    resetPasswordExpiry: { $gt: new Date() },
    isActive: true,
    deletedAt: null,
  });
};

UserSchema.statics.findByRefreshToken = function(token) {
  return this.findOne({
    refreshToken: token,
    isActive: true,
    deletedAt: null,
  });
};

// ============================
// VIRTUALS
// ============================
UserSchema.virtual("fullName").get(function() {
  return `${this.firstName || ""} ${this.lastName || ""}`.trim();
});

UserSchema.virtual("fullName").set(function(fullName) {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length > 0) {
    this.firstName = parts[0];
    this.lastName = parts.slice(1).join(" ");
  }
});

UserSchema.virtual("displayName").get(function() {
  return this.fullName || this.email;
});

UserSchema.virtual("age").get(function() {
  return this.getAge();
});

UserSchema.virtual("accountStatus").get(function() {
  if (this.deletedAt) return "deleted";
  if (!this.isActive) return "inactive";
  if (this.isLocked()) return "locked";
  if (!this.isEmailVerified) return "unverified";
  return "active";
});

// ============================
// EXPORT
// ============================
export const User = mongoose.model("User", UserSchema);