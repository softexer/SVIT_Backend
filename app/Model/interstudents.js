
const mongoose = require("mongoose");

const studentRegistrationSchema = new mongoose.Schema(
    {
        // Academic Details
        userID:{
             type: String,
            required: false
        },
        password:{
             type: String,
            required: false
        },
        
        studentName: {
            type: String,
            required: true,
            trim: true,
        },

        fatherName: {
            type: String,
            required: true,
            trim: true,
        },

        motherName: {
            type: String,
            required: true,
            trim: true,
        },

        interBranch: {
            type: String,
            required: true,
            trim: true,
        },

        interCollegeName: {
            type: String,
            required: true,
            trim: true,
        },

        dateOfBirth: {
            type: String,
            required: true,
        },

        // Contact Details
        studentMobileNumber: {
            type: String,
            required: true,
            match: /^[6-9]\d{9}$/,
        },

        fatherMobileNumber: {
            type: String,
            required: true,
            match: /^[6-9]\d{9}$/,
        },

        emailID: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        },
        hallTicketNumber: {
            type: String,
            unique: true,
            required: true,
            trim: true,
            index: true
        },
        passportSizePhoto: {
            type: String,
            required: false,
        },

        // Residential Address Details

        doorNumber: {
            type: String,
            required: true,
            trim: true,
        },

        street: {
            type: String,
            required: true,
            trim: true,
        },

        landmark: {
            type: String,
            required: true,
            trim: true,
        },

        villageName: {
            type: String,
            required: true,
            trim: true,
        },

        mandal: {
            type: String,
            required: true,
            trim: true,
        },

        district: {
            type: String,
            required: true,
            trim: true,
        },

    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model(
    "StudentRegistration",
    studentRegistrationSchema
);
