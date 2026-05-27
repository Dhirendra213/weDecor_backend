import Contact from "../models/contact.model.js";
import { sendReplyEmail } from "../config/email.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * @route   POST /api/contact
 * @desc    Submit a contact message (customer inquiry)
 * @access  Public
 */
export const submitContact = asyncHandler(async (req, res) => {
  const { name, email, phone, eventType, eventDate, message } = req.body;

  const contact = await Contact.create({
    name,
    email,
    phone,
    eventType,
    eventDate: eventDate || undefined,
    message,
  });

  res.status(201).json(
    new ApiResponse(
      201,
      { contact },
      "Thank you for reaching out! We'll get back to you soon."
    )
  );
});

/**
 * @route   GET /api/contact
 * @desc    Get all contact messages with filters and pagination
 * @access  Admin only
 */
export const getAllContacts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, search } = req.query;

  const query = {};

  if (status) query.status = status;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { message: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [contacts, total] = await Promise.all([
    Contact.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Contact.countDocuments(query),
  ]);

  res.status(200).json(
    new ApiResponse(200, {
      contacts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit),
      },
    }, "Contact messages retrieved successfully.")
  );
});

/**
 * @route   GET /api/contact/:id
 * @desc    Get single contact message by ID
 * @access  Admin only
 */
export const getContactById = asyncHandler(async (req, res) => {
  const contact = await Contact.findById(req.params.id);

  if (!contact) {
    throw new ApiError(404, "Contact message not found.");
  }

  // Auto-mark as read if unread
  if (contact.status === "unread") {
    contact.status = "read";
    await contact.save();
  }

  res.status(200).json(
    new ApiResponse(200, { contact }, "Contact message retrieved successfully.")
  );
});

/**
 * @route   PATCH /api/contact/:id/reply
 * @desc    Reply to a customer contact message (sends email)
 * @access  Admin only
 */
export const replyToContact = asyncHandler(async (req, res) => {
  const { replyMessage } = req.body;

  if (!replyMessage || !replyMessage.trim()) {
    throw new ApiError(400, "Reply message is required.");
  }

  const contact = await Contact.findById(req.params.id);
  if (!contact) {
    throw new ApiError(404, "Contact message not found.");
  }

  // Send email to customer
  try {
    await sendReplyEmail({
      to: contact.email,
      customerName: contact.name,
      subject: `Re: Your ${contact.eventType} Decoration Inquiry — weDecore`,
      replyMessage: replyMessage.trim(),
      originalMessage: contact.message,
    });
  } catch (emailError) {
    console.error("Email send error:", emailError.message);
    throw new ApiError(500, "Failed to send email. Please try again.");
  }

  // Update contact status
  contact.status = "replied";
  contact.adminReply = replyMessage.trim();
  contact.repliedAt = new Date();
  await contact.save();

  res.status(200).json(
    new ApiResponse(200, { contact }, "Reply sent successfully!")
  );
});

/**
 * @route   PATCH /api/contact/:id/status
 * @desc    Update contact message status
 * @access  Admin only
 */
export const updateContactStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!["unread", "read", "replied"].includes(status)) {
    throw new ApiError(400, "Invalid status. Must be: unread, read, or replied.");
  }

  const contact = await Contact.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );

  if (!contact) {
    throw new ApiError(404, "Contact message not found.");
  }

  res.status(200).json(
    new ApiResponse(200, { contact }, "Contact status updated successfully.")
  );
});

/**
 * @route   DELETE /api/contact/:id
 * @desc    Delete a contact message
 * @access  Admin only
 */
export const deleteContact = asyncHandler(async (req, res) => {
  const contact = await Contact.findByIdAndDelete(req.params.id);

  if (!contact) {
    throw new ApiError(404, "Contact message not found.");
  }

  res.status(200).json(
    new ApiResponse(200, null, "Contact message deleted successfully.")
  );
});

/**
 * @route   GET /api/contact/stats
 * @desc    Get contact message statistics
 * @access  Admin only
 */
export const getContactStats = asyncHandler(async (req, res) => {
  const [total, unread, read, replied] = await Promise.all([
    Contact.countDocuments(),
    Contact.countDocuments({ status: "unread" }),
    Contact.countDocuments({ status: "read" }),
    Contact.countDocuments({ status: "replied" }),
  ]);

  res.status(200).json(
    new ApiResponse(200, {
      total,
      unread,
      read,
      replied,
    }, "Contact statistics retrieved successfully.")
  );
});
