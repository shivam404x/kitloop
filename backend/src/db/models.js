import mongoose from 'mongoose';
import {
  CATEGORIES,
  CONDITIONS,
  LISTING_STATUSES,
  REPORT_STATUSES,
  REQUEST_STATUSES,
  USER_ROLES,
} from '../config/constants.js';

const userSchema = new mongoose.Schema(
  {
    displayName: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    campusId: { type: String, required: true, trim: true },
    role: { type: String, enum: USER_ROLES, default: 'student' },
    department: { type: String, default: '', trim: true, maxlength: 80 },
    yearOfStudy: { type: String, default: '', trim: true, maxlength: 40 },
    savedListingIds: [{ type: String }],
  },
  { timestamps: true }
);

const listingSchema = new mongoose.Schema(
  {
    sellerId: { type: String, required: true, index: true },
    campusId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: {
      type: String,
      required: true,
      enum: CATEGORIES.map((c) => c.id),
      index: true,
    },
    condition: {
      type: String,
      required: true,
      enum: CONDITIONS.map((c) => c.id),
    },
    conditionNotes: { type: String, default: '', trim: true, maxlength: 240 },
    price: { type: Number, required: true, min: 0 },
    isFree: { type: Boolean, default: false },
    description: { type: String, required: true, trim: true, maxlength: 1500 },
    imageUrls: [{ type: String }],
    handoverPoint: { type: String, required: true, trim: true, maxlength: 120 },
    status: {
      type: String,
      enum: LISTING_STATUSES,
      default: 'available',
      index: true,
    },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const requestSchema = new mongoose.Schema(
  {
    listingId: { type: String, required: true, index: true },
    buyerId: { type: String, required: true, index: true },
    sellerId: { type: String, required: true, index: true },
    message: { type: String, required: true, trim: true, maxlength: 600 },
    preferredHandover: { type: String, default: '', trim: true, maxlength: 160 },
    sellerReply: { type: String, default: '', trim: true, maxlength: 600 },
    requestStatus: {
      type: String,
      enum: REQUEST_STATUSES,
      default: 'pending',
    },
  },
  { timestamps: true }
);

const reportSchema = new mongoose.Schema(
  {
    listingId: { type: String, required: true, index: true },
    reporterId: { type: String, default: 'anonymous' },
    reporterEmail: { type: String, default: '', trim: true },
    reason: { type: String, required: true, trim: true, maxlength: 120 },
    details: { type: String, default: '', trim: true, maxlength: 800 },
    reviewStatus: {
      type: String,
      enum: REPORT_STATUSES,
      default: 'open',
    },
    moderatorNote: { type: String, default: '', trim: true, maxlength: 400 },
  },
  { timestamps: true }
);

const pilotSignupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, lowercase: true, trim: true },
    campusId: { type: String, required: true, trim: true },
    roleInterest: { type: String, default: 'both', trim: true },
    note: { type: String, default: '', trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
export const ListingModel = mongoose.models.Listing || mongoose.model('Listing', listingSchema);
export const RequestModel = mongoose.models.Request || mongoose.model('Request', requestSchema);
export const ReportModel = mongoose.models.Report || mongoose.model('Report', reportSchema);
export const PilotSignupModel =
  mongoose.models.PilotSignup || mongoose.model('PilotSignup', pilotSignupSchema);
